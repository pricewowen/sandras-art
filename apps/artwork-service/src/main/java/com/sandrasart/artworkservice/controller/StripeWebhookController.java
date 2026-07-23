package com.sandrasart.artworkservice.controller;

import com.sandrasart.artworkservice.entity.Artwork;
import com.sandrasart.artworkservice.repository.ArtworkRepository;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.net.Webhook;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

// Stripe webhook controller — handles payment events from Stripe
@RestController
@RequestMapping("/payments")
public class StripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(StripeWebhookController.class);

    private final ArtworkRepository artworkRepository;
    private final String webhookSecret;

    // Injects artwork repository and Stripe webhook secret
    public StripeWebhookController(
            ArtworkRepository artworkRepository,
            @Value("${stripe.webhook-secret}") String webhookSecret) {
        this.artworkRepository = artworkRepository;
        this.webhookSecret = webhookSecret;
    }

    // Receives Stripe webhook events and processes checkout.session.completed
    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        Event event;

        // Verify webhook signature to prevent spoofed requests
        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            log.error("[STRIPE WEBHOOK] Invalid signature: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid signature");
        } catch (Exception e) {
            log.error("[STRIPE WEBHOOK] Failed to parse event: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid payload");
        }

        log.info("[STRIPE WEBHOOK] Received event: {}", event.getType());

        // Handle checkout.session.completed — mark artwork as sold
        if ("checkout.session.completed".equals(event.getType())) {
            try {
                // Parse raw payload to extract artworkId from metadata or success_url
                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(payload);
                JsonNode data = root.path("data").path("object");

                String artworkIdStr = null;

                // Try metadata first
                JsonNode metadata = data.path("metadata");
                if (!metadata.isMissingNode() && metadata.has("artworkId")) {
                    artworkIdStr = metadata.get("artworkId").asText();
                }

                // Try success_url as fallback
                if (artworkIdStr == null) {
                    JsonNode successUrlNode = data.path("success_url");
                    if (!successUrlNode.isMissingNode()) {
                        String successUrl = successUrlNode.asText();
                        if (successUrl.contains("reference=")) {
                            artworkIdStr = successUrl.split("reference=")[1].split("&")[0];
                        }
                    }
                }

                if (artworkIdStr != null) {
                    Long artworkId = Long.parseLong(artworkIdStr);
                    Optional<Artwork> artworkOpt = artworkRepository.findById(artworkId);
                    if (artworkOpt.isPresent()) {
                        Artwork artwork = artworkOpt.get();
                        artwork.setShopStatus("sold");
                        artwork.setDateUpdated(LocalDateTime.now());
                        artworkRepository.save(artwork);
                        log.info("[STRIPE WEBHOOK] Artwork #{} marked as sold", artworkId);
                    } else {
                        log.warn("[STRIPE WEBHOOK] Artwork #{} not found", artworkId);
                    }
                } else {
                    log.warn("[STRIPE WEBHOOK] No artworkId found in session metadata or success URL");
                }

            } catch (Exception e) {
                log.error("[STRIPE WEBHOOK] Failed to process checkout.session.completed: {}", e.getMessage());
                return ResponseEntity.internalServerError().body("Processing failed");
            }
        }

        return ResponseEntity.ok("Received");
    }
}
