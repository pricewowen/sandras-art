package com.sandrasart.artworkservice.controller;

import com.sandrasart.artworkservice.dto.ApiResponse;
import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.service.ArtworkService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// REST controller for public artwork listing and detail endpoints
@RestController
@RequestMapping("/artworks")
public class ArtworkController {

    private final ArtworkService artworkService;

    // Injects the artwork service
    public ArtworkController(ArtworkService artworkService) {
        this.artworkService = artworkService;
    }

    // Returns a paginated list of artworks, optionally filtered by category
    @GetMapping
    public ApiResponse<PagedResponse<Artwork>> getAll(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String listing,
            @RequestParam(required = false) String shopStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.ok(artworkService.getAll(category, listing, shopStatus, page, size));
    }

    // Returns a single artwork by ID including nested images, or 404 if not found
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Artwork>> getById(@PathVariable Long id) {
        return artworkService.getById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.notFound().build());
    }
}
