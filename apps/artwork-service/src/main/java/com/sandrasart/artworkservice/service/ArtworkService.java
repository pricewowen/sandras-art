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
import com.sandrasart.artworkservice.storage.BlobStorageService;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.UUID;
import java.util.List;
import java.util.Optional;
import java.util.Set;

// Service layer for artwork CRUD, pagination, filtering, and Azure Blob image management
@Service
public class ArtworkService {

    private final ArtworkRepository artworkRepository;
    private final ArtworkImageRepository artworkImageRepository;
    private final BlobStorageService blobStorageService;

    // Injects artwork repository, image repository, and blob storage service
    public ArtworkService(ArtworkRepository artworkRepository,
                          ArtworkImageRepository artworkImageRepository,
                          BlobStorageService blobStorageService) {
        this.artworkRepository = artworkRepository;
        this.artworkImageRepository = artworkImageRepository;
        this.blobStorageService = blobStorageService;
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
        artworks.forEach(a -> a.setImages(artworkImageRepository.findByArtworkId(a.getId())));

        return new PagedResponse<>(artworks, page, size, result.getTotalElements());
    }

    // Selects the appropriate repository query based on which filter params are present
    private Page<Artwork> queryPage(String category, String listing, String shopStatus,
                                    PageRequest pageRequest) {
        boolean hasCategory = category != null && !category.isBlank();
        boolean hasListing = listing != null && !listing.isBlank();
        boolean hasShopStatus = shopStatus != null && !shopStatus.isBlank();

        if (hasListing && hasShopStatus && hasCategory) {
            return artworkRepository.findByListingTypeAndCategoryAndShopStatus(
                    listing, category, shopStatus, pageRequest);
        }
        if (hasListing && hasShopStatus) {
            return artworkRepository.findByListingTypeAndShopStatus(listing, shopStatus, pageRequest);
        }
        if (hasListing && hasCategory) {
            return artworkRepository.findByListingTypeAndCategory(listing, category, pageRequest);
        }
        if (hasListing) {
            return artworkRepository.findByListingType(listing, pageRequest);
        }
        if (hasCategory) {
            return artworkRepository.findByCategory(category, pageRequest);
        }
        return artworkRepository.findAll(pageRequest);
    }

    // Returns a single artwork by ID with nested images, or empty if not found
    public Optional<Artwork> getById(Long id) {
        return artworkRepository.findById(id).map(a -> {
            a.setImages(artworkImageRepository.findByArtworkId(a.getId()));
            return a;
        });
    }

    // Creates a new artwork, uploads its images to Blob storage, and saves image URLs
    public Artwork create(ArtworkCreateRequest request) {
        Artwork artwork = new Artwork();
        artwork.setTitle(request.getTitle());
        artwork.setCategory(request.getType());
        artwork.setDimensions(request.getWidth() + " x " + request.getHeight());
        artwork.setStyle(request.getStyle());
        artwork.setStatus(request.getStatus() != null ? request.getStatus() : "Available");
        artwork.setMedium(request.getMedium());
        artwork.setDescription(request.getDescription());
        artwork.setPrice(request.getPrice());

        Artwork saved = artworkRepository.save(artwork);

        List<ArtworkImage> savedImages = new ArrayList<>();
        if (request.getImages() != null) {
            for (MultipartFile file : request.getImages()) {
                if (file == null || file.isEmpty()) continue;
                validateImageType(file);

                String blobName = UUID.randomUUID() + "-" + file.getOriginalFilename();
                String url;
                try {
                    url = blobStorageService.upload(
                            blobName,
                            file.getInputStream(),
                            file.getSize(),
                            file.getContentType()
                    );
                } catch (IOException e) {
                    throw new UncheckedIOException("Failed to read uploaded image", e);
                }

                ArtworkImage image = new ArtworkImage();
                image.setArtworkId(saved.getId());
                image.setImageUrl(url);
                savedImages.add(artworkImageRepository.save(image));
            }
        }

        saved.setImages(savedImages);
        return saved;
    }

    // Updates artwork metadata; replaces images in Blob storage if new files are provided
    public Optional<Artwork> update(Long id, ArtworkCreateRequest request) {
        Optional<Artwork> existingOpt = artworkRepository.findById(id);
        if (existingOpt.isEmpty()) return Optional.empty();

        Artwork artwork = existingOpt.get();
        artwork.setTitle(request.getTitle());
        artwork.setCategory(request.getType());
        artwork.setDimensions(request.getWidth() + " x " + request.getHeight());
        artwork.setStyle(request.getStyle());
        artwork.setStatus(request.getStatus() != null ? request.getStatus() : artwork.getStatus());
        artwork.setMedium(request.getMedium());
        artwork.setDescription(request.getDescription());
        artwork.setPrice(request.getPrice());
        artwork.setDateUpdated(java.time.LocalDateTime.now());

        Artwork saved = artworkRepository.save(artwork);

        boolean hasNewImages = request.getImages() != null
                && java.util.Arrays.stream(request.getImages()).anyMatch(f -> f != null && !f.isEmpty());

        if (hasNewImages) {
            // Delete old blobs and image rows, then upload and save new images
            List<ArtworkImage> oldImages = artworkImageRepository.findByArtworkId(id);
            oldImages.forEach(img -> blobStorageService.delete(img.getImageUrl()));
            artworkImageRepository.deleteByArtworkId(id);

            List<ArtworkImage> newImages = new ArrayList<>();
            for (MultipartFile file : request.getImages()) {
                if (file == null || file.isEmpty()) continue;
                validateImageType(file);

                String blobName = UUID.randomUUID() + "-" + file.getOriginalFilename();
                String url;
                try {
                    url = blobStorageService.upload(blobName, file.getInputStream(), file.getSize(), file.getContentType());
                } catch (IOException e) {
                    throw new UncheckedIOException("Failed to read uploaded image", e);
                }
                ArtworkImage image = new ArtworkImage();
                image.setArtworkId(id);
                image.setImageUrl(url);
                newImages.add(artworkImageRepository.save(image));
            }
            saved.setImages(newImages);
        } else {
            saved.setImages(artworkImageRepository.findByArtworkId(id));
        }

        return Optional.of(saved);
    }

    // Deletes an artwork and its associated Blob images; returns false if not found
    public boolean delete(Long id) {
        if (artworkRepository.findById(id).isEmpty()) return false;

        List<ArtworkImage> images = artworkImageRepository.findByArtworkId(id);
        images.forEach(img -> blobStorageService.delete(img.getImageUrl()));
        artworkImageRepository.deleteByArtworkId(id);
        artworkRepository.deleteById(id);
        return true;
    }
}
