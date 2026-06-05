package com.sandrasart.artworkservice.service;

import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ArtworkService {

    private final ArtworkRepository artworkRepository;

    public ArtworkService(ArtworkRepository artworkRepository) {
        this.artworkRepository = artworkRepository;
    }

    public List<Artwork> getAll(String category) {
        if (category != null && !category.isBlank()) {
            return artworkRepository.findByCategory(category);
        }
        return artworkRepository.findAll();
    }

    public Optional<Artwork> getById(Long id) {
        return artworkRepository.findById(id);
    }
}
