package com.sandrasart.artworkservice.service;

import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.entity.ArtworkImage;
import com.sandrasart.artworkservice.repository.ArtworkImageRepository;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.sandrasart.artworkservice.dto.ArtworkCreateRequest;
import com.sandrasart.artworkservice.storage.ArtworkBlobPaths;
import com.sandrasart.artworkservice.storage.ArtworkImageConstraints;
import com.sandrasart.artworkservice.storage.BlobStorageService;
import com.sandrasart.artworkservice.storage.ImageWatermarkService;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

// Service layer for artwork CRUD, pagination, filtering, and Azure Blob image management
@Service
public class ArtworkService {

    private final ArtworkRepository artworkRepository;
    private final ArtworkImageRepository artworkImageRepository;
    private final BlobStorageService blobStorageService;
    private final ImageWatermarkService imageWatermarkService;

    // Injects artwork repository, image repository, and blob storage service
    public ArtworkService(ArtworkRepository artworkRepository,
                          ArtworkImageRepository artworkImageRepository,
                          BlobStorageService blobStorageService,
                          ImageWatermarkService imageWatermarkService) {
        this.artworkRepository = artworkRepository;
        this.artworkImageRepository = artworkImageRepository;
        this.blobStorageService = blobStorageService;
        this.imageWatermarkService = imageWatermarkService;
    }

    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    private void validateImageType(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new InvalidFileTypeException(
                    "Invalid file type: " + (contentType != null ? contentType : "unknown")
                            + ". Only JPEG, PNG, WEBP, and GIF images are allowed."
            );
        }
    }

    // Returns a paginated list of artworks with optional filters; hydrates images for each result
    public PagedResponse<Artwork> getAll(String category, String listing, String shopStatus,
                                         int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<Artwork> result = queryPage(category, listing, shopStatus, pageRequest);

        List<Artwork> artworks = result.getContent();
        artworks.forEach(a -> a.setImages(
                artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(a.getId())));

        return new PagedResponse<>(artworks, page, size, result.getTotalElements());
    }

    // Selects the appropriate repository query based on which filter params are present
    private Page<Artwork> queryPage(String category, String listing, String shopStatus,
                                    PageRequest pageRequest) {
        boolean hasCategory = category != null && !category.isBlank();
        boolean hasListing = listing != null && !listing.isBlank();
        boolean hasShopStatus = shopStatus != null && !shopStatus.isBlank();

        if (hasListing && hasShopStatus && hasCategory) {
            return artworkRepository.findByListingTypeAndCategoryAndShopStatusAndDeletedAtIsNull(
                    listing, category, shopStatus, pageRequest);
        }
        if (hasListing && hasShopStatus) {
            return artworkRepository.findByListingTypeAndShopStatusAndDeletedAtIsNull(
                    listing, shopStatus, pageRequest);
        }
        if (hasListing && hasCategory) {
            return artworkRepository.findByListingTypeAndCategoryAndDeletedAtIsNull(
                    listing, category, pageRequest);
        }
        if (hasListing) {
            return artworkRepository.findByListingTypeAndDeletedAtIsNull(listing, pageRequest);
        }
        if (hasShopStatus && hasCategory) {
            return artworkRepository.findByCategoryAndShopStatusAndDeletedAtIsNull(
                    category, shopStatus, pageRequest);
        }
        if (hasShopStatus) {
            return artworkRepository.findByShopStatusAndDeletedAtIsNull(shopStatus, pageRequest);
        }
        if (hasCategory) {
            return artworkRepository.findByCategoryAndDeletedAtIsNull(category, pageRequest);
        }
        return artworkRepository.findByDeletedAtIsNull(pageRequest);
    }

    // Returns a single artwork by ID with nested images, or empty if not found
    public Optional<Artwork> getById(Long id) {
        return artworkRepository.findByIdAndDeletedAtIsNull(id).map(a -> {
            a.setImages(artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(a.getId()));
            return a;
        });
    }

    // Creates a new artwork, uploads its images to Blob storage, and saves image URLs
    @Transactional
    public Artwork create(ArtworkCreateRequest request) {
        Artwork artwork = new Artwork();
        applyRequest(artwork, request, true);
        Artwork saved = artworkRepository.save(artwork);

        List<ArtworkImage> savedImages = new ArrayList<>();
        int sortOrder = 0;
        if (request.getImages() != null) {
            for (MultipartFile file : request.getImages()) {
                if (file == null || file.isEmpty()) continue;
                savedImages.add(saveUploadedImage(
                        saved.getId(), saved.getListingType(), file, sortOrder++));
            }
        }

        saved.setImages(savedImages);
        return saved;
    }

    // Updates artwork metadata; replaces images in Blob storage if new files are provided
    @Transactional
    public Optional<Artwork> update(Long id, ArtworkCreateRequest request) {
        Optional<Artwork> existingOpt = artworkRepository.findByIdAndDeletedAtIsNull(id);
        if (existingOpt.isEmpty()) return Optional.empty();

        Artwork artwork = existingOpt.get();
        applyRequest(artwork, request, false);
        artwork.setDateUpdated(java.time.LocalDateTime.now());

        Artwork saved = artworkRepository.save(artwork);

        boolean hasNewImages = request.getImages() != null
                && java.util.Arrays.stream(request.getImages()).anyMatch(f -> f != null && !f.isEmpty());
        boolean replaceGallery = Boolean.TRUE.equals(request.getReplaceImages()) || hasNewImages;

        if (replaceGallery) {
            saved.setImages(rebuildGallery(saved, request));
        } else {
            saved.setImages(artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(id));
        }

        return Optional.of(saved);
    }

    /**
     * Soft-deletes an artwork so catalogs hide it while the row (and soft order refs) remain.
     * Gallery image rows are removed in the same DB transaction; blob files are deleted only
     * after a successful commit so we never leave DB URLs pointing at missing blobs.
     */
    @Transactional
    public boolean delete(Long id) {
        Optional<Artwork> existingOpt = artworkRepository.findById(id);
        if (existingOpt.isEmpty()) return false;

        Artwork artwork = existingOpt.get();
        if (artwork.getDeletedAt() != null) {
            return true; // idempotent
        }

        List<ArtworkImage> images =
                artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(id);
        List<String> blobUrls = images.stream()
                .map(ArtworkImage::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .toList();

        artwork.setDeletedAt(java.time.LocalDateTime.now());
        artwork.setDateUpdated(java.time.LocalDateTime.now());
        artworkRepository.save(artwork);
        artworkImageRepository.deleteByArtworkId(id);

        // Blobs after commit: orphaned blobs are acceptable; dangling URL rows are not.
        if (org.springframework.transaction.support.TransactionSynchronizationManager
                .isSynchronizationActive()) {
            org.springframework.transaction.support.TransactionSynchronizationManager
                    .registerSynchronization(
                            new org.springframework.transaction.support.TransactionSynchronization() {
                                @Override
                                public void afterCommit() {
                                    for (String url : blobUrls) {
                                        blobStorageService.delete(url);
                                    }
                                }
                            });
        } else {
            for (String url : blobUrls) {
                blobStorageService.delete(url);
            }
        }
        return true;
    }

    private List<ArtworkImage> rebuildGallery(Artwork artwork, ArtworkCreateRequest request) {
        Long artworkId = artwork.getId();
        java.util.List<String> keepUrls = new ArrayList<>();
        if (request.getKeepImageUrls() != null) {
            for (String url : request.getKeepImageUrls()) {
                if (url != null && !url.isBlank()) keepUrls.add(url.trim());
            }
        }
        java.util.List<MultipartFile> newFiles = new ArrayList<>();
        if (request.getImages() != null) {
            for (MultipartFile file : request.getImages()) {
                if (file != null && !file.isEmpty()) newFiles.add(file);
            }
        }

        java.util.List<String> sequence = new ArrayList<>();
        if (request.getImageSequence() != null) {
            sequence.addAll(request.getImageSequence());
        }
        // If no sequence provided, keep existing first then append new uploads.
        if (sequence.isEmpty()) {
            for (int i = 0; i < keepUrls.size(); i++) sequence.add("existing");
            for (int i = 0; i < newFiles.size(); i++) sequence.add("new");
        }

        java.util.Set<String> keepSet = new java.util.HashSet<>(keepUrls);
        List<ArtworkImage> oldImages =
                artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(artworkId);
        List<String> orphanUrls = new ArrayList<>();
        for (ArtworkImage img : oldImages) {
            if (img.getImageUrl() != null && !keepSet.contains(img.getImageUrl())) {
                orphanUrls.add(img.getImageUrl());
            }
        }
        artworkImageRepository.deleteByArtworkId(artworkId);

        List<ArtworkImage> gallery = new ArrayList<>();
        int keepIdx = 0;
        int newIdx = 0;
        int sortOrder = 0;
        for (String kind : sequence) {
            if (kind == null) continue;
            if ("existing".equalsIgnoreCase(kind.trim())) {
                if (keepIdx >= keepUrls.size()) continue;
                ArtworkImage image = new ArtworkImage();
                image.setArtworkId(artworkId);
                image.setImageUrl(keepUrls.get(keepIdx++));
                image.setSortOrder(sortOrder++);
                gallery.add(artworkImageRepository.save(image));
            } else if ("new".equalsIgnoreCase(kind.trim())) {
                if (newIdx >= newFiles.size()) continue;
                gallery.add(saveUploadedImage(
                        artworkId, artwork.getListingType(), newFiles.get(newIdx++), sortOrder++));
            }
        }

        // Delete orphaned blobs only after DB commit (same pattern as soft-delete).
        scheduleBlobDeletesAfterCommit(orphanUrls);
        return gallery;
    }

    private void scheduleBlobDeletesAfterCommit(List<String> blobUrls) {
        if (blobUrls == null || blobUrls.isEmpty()) return;
        if (org.springframework.transaction.support.TransactionSynchronizationManager
                .isSynchronizationActive()) {
            org.springframework.transaction.support.TransactionSynchronizationManager
                    .registerSynchronization(
                            new org.springframework.transaction.support.TransactionSynchronization() {
                                @Override
                                public void afterCommit() {
                                    for (String url : blobUrls) {
                                        blobStorageService.delete(url);
                                    }
                                }
                            });
        } else {
            for (String url : blobUrls) {
                blobStorageService.delete(url);
            }
        }
    }

    private ArtworkImage saveUploadedImage(
            Long artworkId, String listingType, MultipartFile file, int sortOrder) {
        ArtworkImageConstraints.validateUploadBasics(file);
        ImageWatermarkService.WatermarkedImage watermarked;
        try {
            watermarked = imageWatermarkService.process(
                    file.getInputStream(), file.getOriginalFilename());
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to read uploaded image", e);
        }

        String blobName = ArtworkBlobPaths.newImagePath(listingType, artworkId);
        String url = blobStorageService.upload(
                blobName,
                watermarked.inputStream(),
                watermarked.length(),
                watermarked.contentType());

        ArtworkImage image = new ArtworkImage();
        image.setArtworkId(artworkId);
        image.setImageUrl(url);
        image.setSortOrder(sortOrder);
        return artworkImageRepository.save(image);
    }

    private void applyRequest(Artwork artwork, ArtworkCreateRequest request, boolean isCreate) {
        artwork.setTitle(request.getTitle());
        artwork.setCategory(request.getType());
        applyDimensions(artwork, request);
        artwork.setStyle(request.getStyle());
        if (isCreate) {
            artwork.setStatus(request.getStatus() != null ? request.getStatus() : "Available");
        } else {
            artwork.setStatus(request.getStatus() != null ? request.getStatus() : artwork.getStatus());
        }
        artwork.setMedium(request.getMedium());
        artwork.setDescription(request.getDescription());
        artwork.setPrice(request.getPrice());
        if (request.getListingType() != null && !request.getListingType().isBlank()) {
            artwork.setListingType(request.getListingType().trim());
        }
        if (request.getShopStatus() != null && !request.getShopStatus().isBlank()) {
            artwork.setShopStatus(request.getShopStatus().trim());
        }
        applyDateCreated(artwork, request.getDateCreated(), isCreate);
    }

    private static void applyDateCreated(Artwork artwork, String raw, boolean isCreate) {
        if (raw == null || raw.isBlank()) {
            if (isCreate && artwork.getDateCreated() == null) {
                artwork.setDateCreated(java.time.LocalDateTime.now());
            }
            return;
        }
        try {
            artwork.setDateCreated(java.time.LocalDate.parse(raw.trim()).atStartOfDay());
        } catch (java.time.format.DateTimeParseException ignored) {
            // leave existing / default date when the payload is malformed
        }
    }

    private static void applyDimensions(Artwork artwork, ArtworkCreateRequest request) {
        String shape = blankToNull(request.getShape());
        String width = blankToNull(request.getWidth());
        String height = blankToNull(request.getHeight());
        String diameter = blankToNull(request.getDiameter());
        String dimUnit = blankToNull(request.getDimUnit());

        if (shape == null && (width != null || height != null)) {
            shape = "rectangle";
        }
        if (shape == null && diameter != null) {
            shape = "circle";
        }
        if (dimUnit == null && (width != null || height != null || diameter != null)) {
            dimUnit = "in";
        }

        if ("circle".equalsIgnoreCase(shape)) {
            width = null;
            height = null;
        } else if ("rectangle".equalsIgnoreCase(shape)) {
            diameter = null;
        }

        artwork.setShape(shape);
        artwork.setWidth(width);
        artwork.setHeight(height);
        artwork.setDiameter(diameter);
        artwork.setDimUnit(dimUnit);
        artwork.setDimensions(formatDimensionsDisplay(shape, width, height, diameter, dimUnit));
    }

    /** Build display string for browse cards / legacy filter parsing. */
    private static String formatDimensionsDisplay(
            String shape, String width, String height, String diameter, String dimUnit) {
        String unitSuffix = dimUnit == null || dimUnit.isBlank() ? "" : " " + dimUnit.trim();
        if ("circle".equalsIgnoreCase(shape)) {
            if (diameter == null || diameter.isBlank()) return null;
            String dims = ("Ø " + diameter.trim() + unitSuffix).trim();
            return dims.length() <= 100 ? dims : dims.substring(0, 100);
        }
        String w = width == null ? "" : width.trim();
        String h = height == null ? "" : height.trim();
        if (w.isEmpty() && h.isEmpty()) return null;
        String dims;
        if (!w.isEmpty() && !h.isEmpty()) {
            dims = (w + " × " + h + unitSuffix).trim();
        } else {
            dims = ((w.isEmpty() ? h : w) + unitSuffix).trim();
        }
        return dims.length() <= 100 ? dims : dims.substring(0, 100);
    }

    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

}
