package com.sandrasart.artworkservice.controller;

import com.sandrasart.artworkservice.dto.ApiResponse;
import com.sandrasart.artworkservice.dto.ArtworkCreateRequest;
import com.sandrasart.artworkservice.dto.CheckoutRequest;
import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.payment.CheckoutResult;
import com.sandrasart.artworkservice.payment.PaymentPort;
import com.sandrasart.artworkservice.payment.PaymentRequest;
import com.sandrasart.artworkservice.service.ArtworkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

// REST controller for public artwork listing, admin CRUD, and Stripe checkout
@RestController
@RequestMapping("/artworks")
public class ArtworkController {

    private final ArtworkService artworkService;
    private final PaymentPort paymentPort;

    // Injects the artwork service and payment port
    public ArtworkController(ArtworkService artworkService, PaymentPort paymentPort) {
        this.artworkService = artworkService;
        this.paymentPort = paymentPort;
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
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Artwork>> getById(@PathVariable Long id) {
        return artworkService.getById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Artwork not found")));
    }

    // Public endpoint — initiates Stripe checkout session for an available shop artwork
    @PostMapping("/{id}/checkout")
    public ResponseEntity<ApiResponse<CheckoutResult>> checkout(
            @PathVariable Long id,
            @Valid @RequestBody CheckoutRequest req) {

        String method = req.getFulfillmentMethod() == null
                ? ""
                : req.getFulfillmentMethod().trim().toLowerCase();
        if ("dropoff".equals(method)
                && (req.getAddressLine1() == null || req.getAddressLine1().isBlank())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Address line 1 is required for drop-off"));
        }

        // Verify artwork exists and is available for purchase
        return artworkService.getById(id)
                .map(artwork -> {
                    if (!"shop".equalsIgnoreCase(artwork.getListingType())) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body(ApiResponse.<CheckoutResult>error("Only shop listings can be purchased"));
                    }
                    if (!"Available".equalsIgnoreCase(artwork.getStatus())
                            || !"available".equalsIgnoreCase(artwork.getShopStatus())) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body(ApiResponse.<CheckoutResult>error("Artwork is not available for purchase"));
                    }
                    if (artwork.getPrice() == null || artwork.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body(ApiResponse.<CheckoutResult>error("Artwork must have a price greater than zero"));
                    }

                    PaymentRequest paymentRequest = new PaymentRequest(
                            String.valueOf(artwork.getId()),
                            "SHOP",
                            artwork.getPrice(),
                            artwork.getTitle(),
                            req.getCustomerEmail()
                    );
                    paymentRequest.setFirstName(req.getFirstName());
                    paymentRequest.setLastName(req.getLastName());
                    paymentRequest.setPhone(req.getPhone());
                    paymentRequest.setFulfillmentMethod(req.getFulfillmentMethod());
                    paymentRequest.setAddressLine1(req.getAddressLine1());
                    paymentRequest.setAddressLine2(req.getAddressLine2());
                    paymentRequest.setFulfillmentNotes(req.getFulfillmentNotes());

                    CheckoutResult result = paymentPort.initiateCheckout(paymentRequest);

                    if (!result.isSuccess()) {
                        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                                .body(ApiResponse.<CheckoutResult>error(result.getMessage()));
                    }

                    return ResponseEntity.ok(ApiResponse.ok(result, "Checkout session created"));
                })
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
    public ResponseEntity<ApiResponse<Artwork>> update(
            @PathVariable Long id,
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
