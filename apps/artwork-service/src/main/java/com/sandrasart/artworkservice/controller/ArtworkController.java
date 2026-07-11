package com.sandrasart.artworkservice.controller;

import com.sandrasart.artworkservice.dto.ApiResponse;
import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.service.ArtworkService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.sandrasart.artworkservice.dto.ArtworkCreateRequest;
import org.springframework.web.bind.annotation.ModelAttribute;
import jakarta.validation.Valid;

// REST controller for public artwork listing and admin CRUD endpoints
@RestController
@RequestMapping("/artworks")
public class ArtworkController {

    private final ArtworkService artworkService;

    // Injects the artwork service
    public ArtworkController(ArtworkService artworkService) {
        this.artworkService = artworkService;
    }

    // Returns a paginated list of artworks, optionally filtered by category, listing type, and shop status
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
//    @GetMapping("/{id}")
//    public ResponseEntity<ApiResponse<Artwork>> getById(@PathVariable Long id) {
//        return artworkService.getById(id)
//                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
//                .orElse(ResponseEntity.notFound().build());
//    }
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Artwork>> getById(@PathVariable Long id) {
        return artworkService.getById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Artwork not found")));
    }

    // Admin-only: creates a new artwork with multipart image upload to Blob storage
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<Artwork>> create(@Valid @ModelAttribute ArtworkCreateRequest request) {
        Artwork created = artworkService.create(request);
        return ResponseEntity.ok(ApiResponse.ok(created));
    }

    // Admin-only: updates artwork metadata and optionally replaces images in Blob storage
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<Artwork>> update(@PathVariable Long id,
                                                       @Valid @ModelAttribute ArtworkCreateRequest request) {
        return artworkService.update(id, request)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Admin-only: deletes an artwork and its associated Blob images
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!artworkService.delete(id)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
