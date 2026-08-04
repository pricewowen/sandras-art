package com.sandrasart.artworkservice.service;

import com.sandrasart.artworkservice.dto.ArtworkBrowseCriteria;
import com.sandrasart.artworkservice.dto.ArtworkFacetsResponse;
import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.entity.ArtworkImage;
import com.sandrasart.artworkservice.entity.Material;
import com.sandrasart.artworkservice.entity.Style;
import com.sandrasart.artworkservice.repository.ArtworkImageRepository;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import com.sandrasart.artworkservice.repository.ArtworkSpecifications;
import com.sandrasart.artworkservice.repository.MaterialRepository;
import com.sandrasart.artworkservice.repository.StyleRepository;
import com.sandrasart.artworkservice.util.TaxonomyNames;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.sandrasart.artworkservice.dto.ArtworkCreateRequest;
import com.sandrasart.artworkservice.storage.ArtworkBlobPaths;
import com.sandrasart.artworkservice.storage.ArtworkImageConstraints;
import com.sandrasart.artworkservice.storage.BlobStorageService;
import com.sandrasart.artworkservice.storage.ImageWatermarkService;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;

// Core artwork logic. Upload path is multipart, watermark, blob, DB image row.
// Controllers call this for catalog reads, admin writes, and checkout availability checks.
@Service
public class ArtworkService {

    private final ArtworkRepository artworkRepository;
    private final ArtworkImageRepository artworkImageRepository;
    private final MaterialRepository materialRepository;
    private final StyleRepository styleRepository;
    // Real Azure upload when enabled. NoOp refuses fake URLs in local dev.
    private final BlobStorageService blobStorageService;
    // Applies brand watermark before bytes go to blob storage.
    private final ImageWatermarkService imageWatermarkService;

    public ArtworkService(ArtworkRepository artworkRepository,
                          ArtworkImageRepository artworkImageRepository,
                          MaterialRepository materialRepository,
                          StyleRepository styleRepository,
                          BlobStorageService blobStorageService,
                          ImageWatermarkService imageWatermarkService) {
        this.artworkRepository = artworkRepository;
        this.artworkImageRepository = artworkImageRepository;
        this.materialRepository = materialRepository;
        this.styleRepository = styleRepository;
        this.blobStorageService = blobStorageService;
        this.imageWatermarkService = imageWatermarkService;
    }

    // Read path. DB artwork rows plus joined image URL rows per item.
    // criteria carries every optional browse filter; ArtworkSpecifications turns it into a WHERE clause.
    public PagedResponse<Artwork> getAll(ArtworkBrowseCriteria criteria, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, buildSort(criteria));
        Specification<Artwork> spec = ArtworkSpecifications.matching(criteria);
        Page<Artwork> result = artworkRepository.findAll(spec, pageRequest);

        List<Artwork> artworks = result.getContent();
        hydrateImages(artworks);

        return new PagedResponse<>(artworks, page, size, result.getTotalElements());
    }

    // Facet sidebar data for the same criteria used by getAll, minus paging.
    // Bounds (price/date) only apply the listing filter so sliders keep their full range;
    // counts and totalMatches reflect every currently active filter.
    public ArtworkFacetsResponse getFacets(ArtworkBrowseCriteria criteria) {
        List<Artwork> matches = artworkRepository.findAll(ArtworkSpecifications.matching(criteria));

        Map<String, Long> categoryCounts = countBy(matches, Artwork::getCategory);
        Map<String, Long> mediumCounts = countTaxonomy(matches, Artwork::getMaterials);
        Map<String, Long> styleCounts = countTaxonomy(matches, Artwork::getStyles);
        Map<String, Long> statusCounts = "shop".equalsIgnoreCase(criteria.getListing())
                ? countBy(matches, Artwork::getShopStatus)
                : countBy(matches, Artwork::getStatus);

        ArtworkBrowseCriteria boundsCriteria = new ArtworkBrowseCriteria();
        boundsCriteria.setListing(criteria.getListing());
        List<Artwork> boundsRows = artworkRepository.findAll(ArtworkSpecifications.matching(boundsCriteria));

        BigDecimal priceMin = null;
        BigDecimal priceMax = null;
        LocalDate dateMin = null;
        LocalDate dateMax = null;
        for (Artwork artwork : boundsRows) {
            if (artwork.getPrice() != null) {
                if (priceMin == null || artwork.getPrice().compareTo(priceMin) < 0) priceMin = artwork.getPrice();
                if (priceMax == null || artwork.getPrice().compareTo(priceMax) > 0) priceMax = artwork.getPrice();
            }
            if (artwork.getDateCreated() != null) {
                LocalDate day = artwork.getDateCreated().toLocalDate();
                if (dateMin == null || day.isBefore(dateMin)) dateMin = day;
                if (dateMax == null || day.isAfter(dateMax)) dateMax = day;
            }
        }

        return new ArtworkFacetsResponse(
                priceMin,
                priceMax,
                dateMin == null ? null : dateMin.toString(),
                dateMax == null ? null : dateMax.toString(),
                matches.size(),
                categoryCounts,
                mediumCounts,
                styleCounts,
                statusCounts);
    }

    // Header/browse search box. No listing filter so both portfolio and shop pieces can match.
    public List<Artwork> search(String q, int limit) {
        ArtworkBrowseCriteria criteria = new ArtworkBrowseCriteria();
        criteria.setQ(q);
        Specification<Artwork> spec = ArtworkSpecifications.matching(criteria);
        PageRequest pageRequest = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "dateCreated"));
        List<Artwork> artworks = artworkRepository.findAll(spec, pageRequest).getContent();
        hydrateImages(artworks);
        return artworks;
    }

    // Gallery hydrate hop shared by getAll and search. URLs point at Azure blobs.
    private void hydrateImages(List<Artwork> artworks) {
        artworks.forEach(a -> a.setImages(
                artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(a.getId())));
    }

    // newest (default) and oldest sort on dateCreated; price sorts are shop-only by convention.
    // Shop pages get an extra leading order by shopStatus, so "available" sorts before "sold"
    // (alphabetically first). Postgres ASC already puts NULLs last, matching non-shop rows.
    private Sort buildSort(ArtworkBrowseCriteria criteria) {
        List<Sort.Order> orders = new ArrayList<>();
        if (criteria != null && "shop".equalsIgnoreCase(criteria.getListing())) {
            orders.add(Sort.Order.asc("shopStatus"));
        }
        String sort = criteria == null || criteria.getSort() == null ? "newest" : criteria.getSort();
        switch (sort) {
            case "oldest" -> orders.add(Sort.Order.asc("dateCreated"));
            case "price-asc" -> orders.add(Sort.Order.asc("price"));
            case "price-desc" -> orders.add(Sort.Order.desc("price"));
            default -> orders.add(Sort.Order.desc("dateCreated"));
        }
        return Sort.by(orders);
    }

    // Groups non-blank field values into counts, used for facet categoryCounts/statusCounts.
    private Map<String, Long> countBy(List<Artwork> artworks, Function<Artwork, String> keyFn) {
        Map<String, Long> counts = new LinkedHashMap<>();
        artworks.stream()
                .map(keyFn)
                .filter(value -> value != null && !value.isBlank())
                .forEach(value -> counts.merge(value, 1L, Long::sum));
        return counts;
    }

    // Counts individual taxonomy tags across matched artworks for sidebar chips.
    // Tag-level counts for materials/styles, since one artwork can carry multiple tags.
    private Map<String, Long> countTaxonomy(
            List<Artwork> artworks, Function<Artwork, List<String>> tagsFn) {
        Map<String, Long> counts = new LinkedHashMap<>();
        for (Artwork artwork : artworks) {
            List<String> tags = tagsFn.apply(artwork);
            if (tags == null) continue;
            for (String tag : tags) {
                if (tag == null || tag.isBlank()) continue;
                counts.merge(tag, 1L, Long::sum);
            }
        }
        return counts;
    }

    // Used material/style names for admin pickers (active catalog only).
    @Transactional(readOnly = true)
    public Map<String, List<String>> getTaxonomy() {
        Map<String, List<String>> out = new LinkedHashMap<>();
        out.put("categories", artworkRepository.findUsedCategories());
        out.put("materials", materialRepository.findUsedNames());
        out.put("styles", styleRepository.findUsedNames());
        return out;
    }

    // Single artwork read with gallery URLs loaded from DB.
    // Checkout and detail pages use this before Stripe session create or sold redirects.
    public Optional<Artwork> getById(Long id) {
        return artworkRepository.findByIdAndDeletedAtIsNull(id).map(a -> {
            // Gallery URLs ride with the entity so checkout and shop UI can show the piece.
            a.setImages(artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(a.getId()));
            return a;
        });
    }

    // Create hop step 1: save artwork metadata row, then upload each multipart file.
    // Cap is max 5 images. Each file runs validate, watermark, blob upload, then DB image row.
    // At least one image is required for shop listings and portfolio works.
    @Transactional
    public Artwork create(ArtworkCreateRequest request) {
        int nonEmpty = 0;
        if (request.getImages() != null) {
            for (MultipartFile file : request.getImages()) {
                if (file != null && !file.isEmpty()) nonEmpty++;
            }
        }
        if (nonEmpty < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "At least one image is required.");
        }
        if (nonEmpty > ArtworkImageConstraints.MAX_FILES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You can upload up to " + ArtworkImageConstraints.MAX_FILES + " images.");
        }

        Artwork artwork = new Artwork();
        applyRequest(artwork, request, true);
        // Persist artwork first so we have an id for blob paths and image rows.
        Artwork saved = artworkRepository.save(artwork);

        List<ArtworkImage> savedImages = new ArrayList<>();
        int sortOrder = 0;
        for (MultipartFile file : request.getImages()) {
            if (file == null || file.isEmpty()) continue;
            // Each file runs validate, watermark, blob upload, DB image row.
            savedImages.add(saveUploadedImage(
                    saved.getId(), saved.getListingType(), file, sortOrder++));
        }

        // Attach gallery on the returned entity for the API response.
        saved.setImages(savedImages);
        pruneUnusedTaxonomy();
        return saved;
    }

    // Update metadata row. Optional gallery rebuild reruns the upload pipeline for new files.
    @Transactional
    public Optional<Artwork> update(Long id, ArtworkCreateRequest request) {
        Optional<Artwork> existingOpt = artworkRepository.findByIdAndDeletedAtIsNull(id);
        if (existingOpt.isEmpty()) return Optional.empty();

        Artwork artwork = existingOpt.get();
        applyRequest(artwork, request, false);
        artwork.setDateUpdated(java.time.LocalDateTime.now());

        Artwork saved = artworkRepository.save(artwork);

        // New multipart files or an explicit replace flag both rebuild the gallery.
        boolean hasNewImages = request.getImages() != null
                && java.util.Arrays.stream(request.getImages()).anyMatch(f -> f != null && !f.isEmpty());
        boolean replaceGallery = Boolean.TRUE.equals(request.getReplaceImages()) || hasNewImages;

        if (replaceGallery) {
            saved.setImages(rebuildGallery(saved, request));
        } else {
            // Metadata-only update still returns current image rows.
            List<ArtworkImage> current =
                    artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(id);
            if (current.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "At least one image is required.");
            }
            saved.setImages(current);
        }

        pruneUnusedTaxonomy();
        return Optional.of(saved);
    }

    // Soft delete hides catalog rows. Blob files removed only after DB commit succeeds.
    @Transactional
    public boolean delete(Long id) {
        Optional<Artwork> existingOpt = artworkRepository.findById(id);
        if (existingOpt.isEmpty()) return false;

        Artwork artwork = existingOpt.get();
        if (artwork.getDeletedAt() != null) {
            // Already soft-deleted. Treat as success so retries stay safe.
            return true;
        }

        List<ArtworkImage> images =
                artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(id);
        // Collect blob URLs before image rows are deleted from DB.
        List<String> blobUrls = images.stream()
                .map(ArtworkImage::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .toList();

        artwork.setDeletedAt(java.time.LocalDateTime.now());
        artwork.setDateUpdated(java.time.LocalDateTime.now());
        artworkRepository.save(artwork);
        artworkImageRepository.deleteByArtworkId(id);

        // Delete Azure blobs after commit so DB never keeps URLs to missing files.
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
            // No active transaction sync, so delete blobs immediately.
            for (String url : blobUrls) {
                blobStorageService.delete(url);
            }
        }
        pruneUnusedTaxonomy();
        return true;
    }

    // Reorders kept URLs and new uploads, then deletes orphaned blobs after commit.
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
        if (keepUrls.isEmpty() && newFiles.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "At least one image is required.");
        }
        if (keepUrls.size() + newFiles.size() > ArtworkImageConstraints.MAX_FILES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You can upload up to " + ArtworkImageConstraints.MAX_FILES + " images.");
        }

        // imageSequence tokens are "existing" or "new" and control final gallery order.
        java.util.List<String> sequence = new ArrayList<>();
        if (request.getImageSequence() != null) {
            sequence.addAll(request.getImageSequence());
        }
        // Default order keeps existing URLs first then appends new uploads.
        if (sequence.isEmpty()) {
            for (int i = 0; i < keepUrls.size(); i++) sequence.add("existing");
            for (int i = 0; i < newFiles.size(); i++) sequence.add("new");
        }

        java.util.Set<String> keepSet = new java.util.HashSet<>(keepUrls);
        List<ArtworkImage> oldImages =
                artworkImageRepository.findByArtworkIdOrderBySortOrderAscIdAsc(artworkId);
        // URLs not in keepUrls become orphaned blobs after the DB rows are replaced.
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
                // Reuse prior blob URL, only rewrite the DB image row.
                ArtworkImage image = new ArtworkImage();
                image.setArtworkId(artworkId);
                image.setImageUrl(keepUrls.get(keepIdx++));
                image.setSortOrder(sortOrder++);
                gallery.add(artworkImageRepository.save(image));
            } else if ("new".equalsIgnoreCase(kind.trim())) {
                if (newIdx >= newFiles.size()) continue;
                // New multipart file goes through watermark and blob upload.
                gallery.add(saveUploadedImage(
                        artworkId, artwork.getListingType(), newFiles.get(newIdx++), sortOrder++));
            }
        }

        scheduleBlobDeletesAfterCommit(orphanUrls);
        return gallery;
    }

    // Defers Azure delete until the DB transaction commits.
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

    // Central upload hop: multipart in, watermarked JPEG out, blob URL saved to DB.
    private ArtworkImage saveUploadedImage(
            Long artworkId, String listingType, MultipartFile file, int sortOrder) {
        // Reject oversized or wrong content types before reading pixels again.
        ArtworkImageConstraints.validateUploadBasics(file);
        ImageWatermarkService.WatermarkedImage watermarked;
        try {
            // Multipart bytes become a watermarked JPEG stream ready for Azure.
            watermarked = imageWatermarkService.process(
                    file.getInputStream(), file.getOriginalFilename());
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to read uploaded image", e);
        }

        // Blob key under listings/ or pieces/ for this artwork id.
        String blobName = ArtworkBlobPaths.newImagePath(listingType, artworkId);
        // Watermarked bytes go to Azure. Returned URL becomes the public image URL.
        String url = blobStorageService.upload(
                blobName,
                watermarked.inputStream(),
                watermarked.length(),
                watermarked.contentType());

        // Persist blob URL in artwork_images for catalog and checkout display.
        ArtworkImage image = new ArtworkImage();
        image.setArtworkId(artworkId);
        image.setImageUrl(url);
        image.setSortOrder(sortOrder);
        return artworkImageRepository.save(image);
    }

    // Maps create/update form fields onto the Artwork entity.
    private void applyRequest(Artwork artwork, ArtworkCreateRequest request, boolean isCreate) {
        artwork.setTitle(request.getTitle());
        // Form field "type" becomes the category column used by browse filters.
        artwork.setCategory(normalizeCategory(request.getType()));
        applyDimensions(artwork, request);
        if (isCreate) {
            // New rows default to Available when the form omits status.
            artwork.setStatus(request.getStatus() != null ? request.getStatus() : "Available");
        } else {
            // Update keeps the prior status when the form leaves it blank.
            artwork.setStatus(request.getStatus() != null ? request.getStatus() : artwork.getStatus());
        }
        artwork.setMaterialSet(resolveMaterials(request.getMaterials()));
        artwork.setStyleSet(resolveStyles(request.getStyles()));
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

    // Category is a fixed choice. Only wall-art and table are accepted, with legacy alias folds
    // (wall art, tables) mapped onto those two slugs. Anything else is rejected.
    private static String normalizeCategory(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category is required.");
        }
        String trimmed = raw.trim();
        String folded = trimmed.toLowerCase(java.util.Locale.ROOT).replace('-', ' ').replaceAll("\\s+", " ");
        if (folded.equals("wall art") || folded.equals("wallart")) {
            return "wall-art";
        }
        if (folded.equals("table") || folded.equals("tables")) {
            return "table";
        }
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Category must be Wall Art or Tables.");
    }

    // Normalize, upsert, and attach 1 to 3 materials.
    private Set<Material> resolveMaterials(List<String> raw) {
        List<String> names = normalizeTagList(raw, TaxonomyNames.MAX_MATERIALS, true, "Materials");
        Set<Material> resolved = new LinkedHashSet<>();
        for (String name : names) {
            resolved.add(materialRepository.findByNameIgnoreCase(name).orElseGet(() -> {
                Material created = new Material();
                created.setName(name);
                return materialRepository.save(created);
            }));
        }
        return resolved;
    }

    // Normalize, upsert, and attach 1 to 3 styles.
    private Set<Style> resolveStyles(List<String> raw) {
        List<String> names = normalizeTagList(raw, TaxonomyNames.MAX_STYLES, true, "Styles");
        Set<Style> resolved = new LinkedHashSet<>();
        for (String name : names) {
            resolved.add(styleRepository.findByNameIgnoreCase(name).orElseGet(() -> {
                Style created = new Style();
                created.setName(name);
                return styleRepository.save(created);
            }));
        }
        return resolved;
    }

    // Validates or normalizes input before persistence.
    private static List<String> normalizeTagList(
            List<String> raw, int max, boolean required, String label) {
        List<String> out = new ArrayList<>();
        Set<String> seen = new LinkedHashSet<>();
        if (raw != null) {
            for (String value : raw) {
                if (value == null) continue;
                // Allow a single comma-joined part from older clients.
                for (String part : value.split(",")) {
                    String normalized = TaxonomyNames.normalize(part);
                    if (normalized.isEmpty()) continue;
                    if (normalized.length() < TaxonomyNames.MIN_NAME_LENGTH) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Each tag must be at least " + TaxonomyNames.MIN_NAME_LENGTH + " characters.");
                    }
                    if (normalized.length() > TaxonomyNames.MAX_NAME_LENGTH) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Each tag must be at most " + TaxonomyNames.MAX_NAME_LENGTH + " characters.");
                    }
                    if (!TaxonomyNames.isValid(normalized)) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                TaxonomyNames.charsetMessage(label));
                    }
                    String key = normalized.toLowerCase();
                    if (seen.contains(key)) continue;
                    seen.add(key);
                    out.add(normalized);
                    if (out.size() > max) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Choose at most " + max + " tags.");
                    }
                }
            }
        }
        if (required && out.isEmpty()) {
            String singular = label.endsWith("s")
                    ? label.substring(0, label.length() - 1).toLowerCase()
                    : label.toLowerCase();
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Select at least one " + singular + ".");
        }
        return out;
    }

    // Runs after create/update/delete so orphaned material and style rows do not pile up.
    private void pruneUnusedTaxonomy() {
        materialRepository.deleteOrphans();
        styleRepository.deleteOrphans();
    }

    // Parses optional dateCreated from create form. Ignores bad input.
    private static void applyDateCreated(Artwork artwork, String raw, boolean isCreate) {
        if (raw == null || raw.isBlank()) {
            if (isCreate && artwork.getDateCreated() == null) {
                artwork.setDateCreated(java.time.LocalDateTime.now());
            }
            return;
        }
        try {
            // Date-only form values become midnight LocalDateTime.
            artwork.setDateCreated(java.time.LocalDate.parse(raw.trim()).atStartOfDay());
        } catch (java.time.format.DateTimeParseException ignored) {
            // Leave existing or default date when the payload is malformed.
        }
    }

    // Maps shape and size fields from form onto artwork columns.
    private static void applyDimensions(Artwork artwork, ArtworkCreateRequest request) {
        String shape = blankToNull(request.getShape());
        String width = blankToNull(request.getWidth());
        String height = blankToNull(request.getHeight());
        String diameter = blankToNull(request.getDiameter());
        String dimUnit = blankToNull(request.getDimUnit());

        // Circle listings keep diameter only. Rectangle listings keep width and height only.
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
        // Display string is also stored for cards and legacy filters.
        artwork.setDimensions(formatDimensionsDisplay(shape, width, height, diameter, dimUnit));
    }

    // Human readable dimensions string for cards and legacy filters.
    private static String formatDimensionsDisplay(
            String shape, String width, String height, String diameter, String dimUnit) {
        String unitSuffix = dimUnit == null || dimUnit.isBlank() ? "" : " " + dimUnit.trim();
        if ("circle".equalsIgnoreCase(shape)) {
            if (diameter == null || diameter.isBlank()) return null;
            String dims = ("Ø " + diameter.trim() + unitSuffix).trim();
            // Column length cap keeps long unit strings from overflowing the DB field.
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

    // Normalizes optional form strings to null when blank.
    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

}
