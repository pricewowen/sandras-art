package com.sandrasart.artworkservice.service;

import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.repository.ArtworkImageRepository;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ArtworkService {

    private final ArtworkRepository artworkRepository;
    private final ArtworkImageRepository artworkImageRepository;

    public ArtworkService(ArtworkRepository artworkRepository,
                          ArtworkImageRepository artworkImageRepository) {
        this.artworkRepository = artworkRepository;
        this.artworkImageRepository = artworkImageRepository;
    }

    public PagedResponse<Artwork> getAll(String category, String listing, String shopStatus,
                                           int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<Artwork> result = queryPage(category, listing, shopStatus, pageRequest);

        List<Artwork> artworks = result.getContent();
        artworks.forEach(a -> a.setImages(artworkImageRepository.findByArtworkId(a.getId())));

        return new PagedResponse<>(artworks, page, size, result.getTotalElements());
    }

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

    public Optional<Artwork> getById(Long id) {
        return artworkRepository.findById(id).map(a -> {
            a.setImages(artworkImageRepository.findByArtworkId(a.getId()));
            return a;
        });
    }
}
