package com.sandrasart.artworkservice.service;

import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.entity.ArtworkImage;
import com.sandrasart.artworkservice.repository.ArtworkImageRepository;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

// Service layer handling artwork business logic
@Service
public class ArtworkService {

    private final ArtworkRepository artworkRepository;
    private final ArtworkImageRepository artworkImageRepository;

    // Injects artwork and image repositories
    public ArtworkService(ArtworkRepository artworkRepository,
                          ArtworkImageRepository artworkImageRepository) {
        this.artworkRepository = artworkRepository;
        this.artworkImageRepository = artworkImageRepository;
    }

    // Returns a paginated list of artworks, optionally filtered by category
    public PagedResponse<Artwork> getAll(String category, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<Artwork> result;

        if (category != null && !category.isBlank()) {
            result = artworkRepository.findByCategory(category, pageRequest);
        } else {
            result = artworkRepository.findAll(pageRequest);
        }

        // Attach images to each artwork
        List<Artwork> artworks = result.getContent();
        artworks.forEach(a -> a.setImages(artworkImageRepository.findByArtworkId(a.getId())));

        return new PagedResponse<>(artworks, page, size, result.getTotalElements());
    }

    // Returns a single artwork by ID with its images, or empty if not found
    public Optional<Artwork> getById(Long id) {
        return artworkRepository.findById(id).map(a -> {
            a.setImages(artworkImageRepository.findByArtworkId(a.getId()));
            return a;
        });
    }
}
