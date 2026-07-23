package com.sandrasart.artworkservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.payment.OrderCreateClient;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.net.Webhook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

// Stripe webhook entry. Paid checkout marks artwork sold then calls order-service.
@RestController
@RequestMapping("/payments")
public class StripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(StripeWebhookController.class);

    private final ArtworkRepository artworkRepository;
    // HTTP client hop to order-service after local DB update
    private final OrderCreateClient orderCreateClient;
    private final String webhookSecret;

    public StripeWebhookController(
            ArtworkRepository artworkRepository,
            OrderCreateClient orderCreateClient,
            @Value("${stripe.webhook-secret:}") String webhookSecret) {
        this.artworkRepository = artworkRepository;
        this.orderCreateClient = orderCreateClient;
        this.webhookSecret = webhookSecret;
    }

    // Public route secured by Stripe signature, not JWT
    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        if (!StringUtils.hasText(webhookSecret)) {
            log.error("[STRIPE WEBHOOK] stripe.webhook-secret is not configured");
            return ResponseEntity.internalServerError().body("Webhook not configured");
        }

        Event event;
        try {
            // Verify payload came from Stripe before any side effects
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            log.error("[STRIPE WEBHOOK] Invalid signature: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid signature");
        } catch (Exception e) {
            log.error("[STRIPE WEBHOOK] Failed to parse event: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid payload");
        }

        log.info("[STRIPE WEBHOOK] Received event: {}", event.getType());

        // Main post-payment hop triggered when buyer completes Stripe Checkout
        if ("checkout.session.completed".equals(event.getType())) {
            try {
                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(payload);
                JsonNode data = root.path("data").path("object");
                JsonNode metadata = data.path("metadata");

                // Resolve artwork id from metadata set during checkout initiation
                String artworkIdStr = text(metadata, "artworkId");
                if (artworkIdStr == null) {
                    artworkIdStr = text(metadata, "referenceId");
                }
                // Fallback parse from success_url query if metadata is missing
                if (artworkIdStr == null) {
                    JsonNode successUrlNode = data.path("success_url");
                    if (!successUrlNode.isMissingNode()) {
                        String successUrl = successUrlNode.asText();
                        artworkIdStr = queryParam(successUrl, "id");
                        if (artworkIdStr == null) {
                            artworkIdStr = queryParam(successUrl, "reference");
                        }
                    }
                }

                if (artworkIdStr == null) {
                    log.warn("[STRIPE WEBHOOK] No artworkId found in session metadata or success URL");
                    return ResponseEntity.ok("Received");
                }

                Long artworkId = Long.parseLong(artworkIdStr);
                Optional<Artwork> artworkOpt = artworkRepository.findById(artworkId);
                if (artworkOpt.isEmpty()) {
                    log.warn("[STRIPE WEBHOOK] Artwork #{} not found", artworkId);
                    return ResponseEntity.ok("Received");
                }

                Artwork artwork = artworkOpt.get();
                // Mark sold in artwork DB so catalog hides the listing from other buyers
                if (!"sold".equalsIgnoreCase(artwork.getShopStatus())) {
                    artwork.setShopStatus("sold");
                    artwork.setDateUpdated(LocalDateTime.now());
                    artworkRepository.save(artwork);
                    log.info("[STRIPE WEBHOOK] Artwork #{} marked as sold", artworkId);
                } else {
                    log.info("[STRIPE WEBHOOK] Artwork #{} already sold (idempotent)", artworkId);
                }

                // Pull buyer and fulfillment fields echoed from checkout metadata
                String email = text(metadata, "customerEmail");
                if (email == null) {
                    email = text(data, "customer_email");
                }
                if (email == null) {
                    email = text(data, "customer_details", "email");
                }

                String firstName = text(metadata, "firstName");
                String lastName = text(metadata, "lastName");
                String phone = text(metadata, "phone");
                String artworkTitle = text(metadata, "artworkTitle");
                if (artworkTitle == null) {
                    artworkTitle = artwork.getTitle();
                }
                BigDecimal totalAmount = parseAmount(text(metadata, "totalAmount"));
                if (totalAmount == null) {
                    totalAmount = artwork.getPrice();
                }

                // Final hop: create shop order row in order-service via internal API
                orderCreateClient.createShopOrder(
                        artworkId,
                        artworkTitle,
                        totalAmount,
                        firstName,
                        lastName,
                        email,
                        phone,
                        text(metadata, "fulfillmentMethod"),
                        text(metadata, "addressLine1"),
                        text(metadata, "addressLine2"),
                        text(metadata, "fulfillmentNotes")
                );

            } catch (Exception e) {
                log.error("[STRIPE WEBHOOK] Failed to process checkout.session.completed: {}",
                        e.getMessage());
                return ResponseEntity.internalServerError().body("Processing failed");
            }
        }

        return ResponseEntity.ok("Received");
    }

    // Parses totalAmount metadata from checkout session. Falls back to artwork price
    private static BigDecimal parseAmount(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        try {
            return new BigDecimal(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    // Reads trimmed non blank string from JSON node field
    private static String text(JsonNode node, String field) {
        if (node == null || node.isMissingNode() || !node.has(field) || node.get(field).isNull()) {
            return null;
        }
        String value = node.get(field).asText();
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    // Reads nested JSON field through parent node
    private static String text(JsonNode node, String parent, String field) {
        if (node == null || node.isMissingNode()) {
            return null;
        }
        return text(node.path(parent), field);
    }

    // Fallback artwork id parse from success_url query when metadata is missing
    private static String queryParam(String url, String name) {
        if (url == null || url.isBlank()) {
            return null;
        }
        String marker = name + "=";
        int start = url.indexOf(marker);
        if (start < 0) {
            return null;
        }
        start += marker.length();
        int end = url.indexOf('&', start);
        String value = end < 0 ? url.substring(start) : url.substring(start, end);
        return value.isBlank() ? null : value;
    }
}
