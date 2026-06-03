package com.sandrasart.artworkservice.controller;

import com.sandrasart.artworkservice.dto.ApiResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/artworks")
public class ArtworkController {

    private final ArtworkRepository artworkRepository;

    public ArtworkController(ArtworkRepository artworkRepository) {
        this.artworkRepository = artworkRepository;
    }

    @GetMapping
    public ApiResponse<List<Artwork>> getAll(
            @RequestParam(required = false) String category) {
        List<Artwork> artworks = (category != null && !category.isBlank())
                ? artworkRepository.findByCategory(category)
                : artworkRepository.findAll();
        return ApiResponse.ok(artworks);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Artwork>> getById(@PathVariable Long id) {
        return artworkRepository.findById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.notFound().build());
    }
}