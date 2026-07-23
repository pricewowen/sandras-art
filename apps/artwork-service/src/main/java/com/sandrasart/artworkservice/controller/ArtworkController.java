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

// REST entry point for artwork reads, admin writes, and shop checkout
@RestController
@RequestMapping("/artworks")
public class ArtworkController {

    private final ArtworkService artworkService;
    // Swapped at runtime by PaymentConfig (Stripe or logging stub)
    private final PaymentPort paymentPort;

    public ArtworkController(ArtworkService artworkService, PaymentPort paymentPort) {
        this.artworkService = artworkService;
        this.paymentPort = paymentPort;
    }

    // Public catalog read. No blob or payment hops.
    @GetMapping
    public ApiResponse<PagedResponse<Artwork>> getAll(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String listing,
            @RequestParam(required = false) String shopStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.ok(artworkService.getAll(category, listing, shopStatus, page, size));
    }

    // Public detail read. Loads artwork row plus image URL rows from DB.
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Artwork>> getById(@PathVariable Long id) {
        return artworkService.getById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Artwork not found")));
    }

    // Public checkout hop. Validates artwork then hands off to Stripe via PaymentPort.
    @PostMapping("/{id}/checkout")
    public ResponseEntity<ApiResponse<CheckoutResult>> checkout(
            @PathVariable Long id,
            @Valid @RequestBody CheckoutRequest req) {

        // Drop-off fulfillment needs a ship-to address in the checkout payload
        String method = req.getFulfillmentMethod() == null
                ? ""
                : req.getFulfillmentMethod().trim().toLowerCase();
        if ("dropoff".equals(method)
                && (req.getAddressLine1() == null || req.getAddressLine1().isBlank())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Address line 1 is required for drop-off"));
        }

        // Load artwork from DB before any payment call
        return artworkService.getById(id)
                .map(artwork -> {
                    // Only shop listings with available status can enter Stripe checkout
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

                    // Build payment DTO. referenceId is artwork id for webhook lookup later.
                    PaymentRequest paymentRequest = new PaymentRequest(
                            String.valueOf(artwork.getId()),
                            "SHOP",
                            artwork.getPrice(),
                            artwork.getTitle(),
                            req.getCustomerEmail()
                    );
                    // Customer and fulfillment fields ride in Stripe session metadata
                    paymentRequest.setFirstName(req.getFirstName());
                    paymentRequest.setLastName(req.getLastName());
                    paymentRequest.setPhone(req.getPhone());
                    paymentRequest.setFulfillmentMethod(req.getFulfillmentMethod());
                    paymentRequest.setAddressLine1(req.getAddressLine1());
                    paymentRequest.setAddressLine2(req.getAddressLine2());
                    paymentRequest.setFulfillmentNotes(req.getFulfillmentNotes());

                    // Checkout hop. StripePaymentAdapter creates session and returns hosted URL
                    CheckoutResult result = paymentPort.initiateCheckout(paymentRequest);

                    if (!result.isSuccess()) {
                        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                                .body(ApiResponse.<CheckoutResult>error(result.getMessage()));
                    }

                    // Client redirects buyer to result.checkoutUrl. Sold status comes from webhook.
                    return ResponseEntity.ok(ApiResponse.ok(result, "Checkout session created"));
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Artwork not found")));
    }

    // Admin only. Multipart upload enters ArtworkService create pipeline.
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<Artwork>> create(@Valid @ModelAttribute ArtworkCreateRequest request) {
        // Inside the service, validate the file, apply watermark, upload to Azure blob, then save the image URL to DB.
        Artwork created = artworkService.create(request);
        return ResponseEntity.ok(ApiResponse.ok(created));
    }

    // Admin only. Metadata update plus optional gallery replace through same upload pipeline.
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<Artwork>> update(
            @PathVariable Long id,
            @Valid @ModelAttribute ArtworkCreateRequest request) {
        return artworkService.update(id, request)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Admin only. Soft delete in DB then blob cleanup after commit.
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!artworkService.delete(id)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
