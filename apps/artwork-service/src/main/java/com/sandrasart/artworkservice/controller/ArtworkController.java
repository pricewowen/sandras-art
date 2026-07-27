package com.sandrasart.artworkservice.controller;

import com.sandrasart.common.ApiResponse;
import com.sandrasart.artworkservice.dto.ArtworkCreateRequest;
import com.sandrasart.artworkservice.dto.CheckoutRequest;
import com.sandrasart.artworkservice.dto.PagedResponse;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.payment.CheckoutResult;
import com.sandrasart.artworkservice.payment.PaymentPort;
import com.sandrasart.artworkservice.payment.PaymentRequest;
import com.sandrasart.artworkservice.service.ArtworkService;
import com.sandrasart.security.SecurityRoles;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

// REST entry point for artwork reads, admin writes, and shop checkout.
// Public GETs and checkout are open in SecurityConfig. Admin writes need JWT ADMIN or SUPER_ADMIN.
@RestController
@RequestMapping("/artworks")
public class ArtworkController {

    // Catalog and upload logic lives here, not in the controller.
    private final ArtworkService artworkService;
    // Swapped at runtime by PaymentConfig (Stripe or logging stub).
    private final PaymentPort paymentPort;

    public ArtworkController(ArtworkService artworkService, PaymentPort paymentPort) {
        this.artworkService = artworkService;
        this.paymentPort = paymentPort;
    }

    // Public catalog read. No blob or payment hops.
    // listing=portfolio returns showcase pieces. listing=shop returns purchasable listings.
    // shopStatus further narrows shop rows (example: available) and is ignored when blank.
    // category is an optional browse tag. Soft-deleted rows stay out of every result.
    @GetMapping
    public ApiResponse<PagedResponse<Artwork>> getAll(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String listing,
            @RequestParam(required = false) String shopStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        // Goes to ArtworkService.getAll, then ArtworkRepository filter methods, then image hydrate.
        return ApiResponse.ok(artworkService.getAll(category, listing, shopStatus, page, size));
    }

    // Public detail read. Loads artwork row plus image URL rows from DB.
    // Missing or soft-deleted ids become HTTP 404 with an ApiResponse error body.
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Artwork>> getById(@PathVariable Long id) {
        return artworkService.getById(id)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Artwork not found")));
    }

    // Public checkout hop. Validates artwork then hands off to Stripe via PaymentPort.
    // Guests and customers may buy. Staff JWTs are rejected (dual-account pattern).
    // After Stripe payment, StripeWebhookController marks sold then calls order-service.
    @PostMapping("/{id}/checkout")
    public ResponseEntity<ApiResponse<CheckoutResult>> checkout(
            @PathVariable Long id,
            @Valid @RequestBody CheckoutRequest req,
            Authentication authentication) {

        // Staff accounts shop with a separate customer login, not their admin JWT.
        if (SecurityRoles.isStaff(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(
                            "Staff accounts cannot place shop orders. Use a customer account."));
        }

        // Drop-off fulfillment needs a ship-to address in the checkout payload.
        String method = req.getFulfillmentMethod() == null
                ? ""
                : req.getFulfillmentMethod().trim().toLowerCase();
        if ("dropoff".equals(method)
                && (req.getAddressLine1() == null || req.getAddressLine1().isBlank())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Address line 1 is required for drop-off"));
        }

        // Load artwork from DB before any payment call.
        return artworkService.getById(id)
                .map(artwork -> {
                    // Only shop listings with available status can enter Stripe checkout.
                    if (!"shop".equalsIgnoreCase(artwork.getListingType())) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body(ApiResponse.<CheckoutResult>error("Only shop listings can be purchased"));
                    }
                    // Both status and shopStatus must say available so sold pieces cannot re-checkout.
                    if (!"Available".equalsIgnoreCase(artwork.getStatus())
                            || !"available".equalsIgnoreCase(artwork.getShopStatus())) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body(ApiResponse.<CheckoutResult>error("Artwork is not available for purchase"));
                    }
                    // Stripe line items need a positive CAD amount.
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
                    // Customer and fulfillment fields ride in Stripe session metadata.
                    // Webhook later copies them into the order-service create body.
                    paymentRequest.setFirstName(req.getFirstName());
                    paymentRequest.setLastName(req.getLastName());
                    paymentRequest.setPhone(req.getPhone());
                    paymentRequest.setFulfillmentMethod(req.getFulfillmentMethod());
                    paymentRequest.setAddressLine1(req.getAddressLine1());
                    paymentRequest.setAddressLine2(req.getAddressLine2());
                    paymentRequest.setFulfillmentNotes(req.getFulfillmentNotes());

                    // Checkout hop. StripePaymentAdapter creates session and returns hosted URL.
                    // LoggingPaymentAdapter stub returns success with no URL when Stripe is unset.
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
    // JWT role gate is ADMIN or SUPER_ADMIN in SecurityConfig.
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<Artwork>> create(@Valid @ModelAttribute ArtworkCreateRequest request) {
        // Validate file, apply watermark, upload to Azure blob, then save the image URL to DB.
        // Max 5 images per artwork. Soft-delete is separate on DELETE.
        Artwork created = artworkService.create(request);
        return ResponseEntity.ok(ApiResponse.ok(created));
    }

    // Admin only. Metadata update plus optional gallery replace through same upload pipeline.
    // Missing id becomes HTTP 404 with an empty body from ResponseEntity.notFound.
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<ApiResponse<Artwork>> update(
            @PathVariable Long id,
            @Valid @ModelAttribute ArtworkCreateRequest request) {
        return artworkService.update(id, request)
                .map(a -> ResponseEntity.ok(ApiResponse.ok(a)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Admin only. Soft delete in DB then blob cleanup after commit.
    // False from the service means the row was never found.
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (!artworkService.delete(id)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
