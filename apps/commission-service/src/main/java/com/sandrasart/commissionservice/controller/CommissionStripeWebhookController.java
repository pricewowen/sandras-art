package com.sandrasart.commissionservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.commissionservice.service.CommissionService;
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

// Stripe webhook for commission acceptance payment.
// Expected hop: Checkout complete, then this handler, then markPaid and paid email.
@RestController
@RequestMapping("/commissions/payments")
public class CommissionStripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(CommissionStripeWebhookController.class);

    // DB status hop and paid email live here, not in the controller.
    private final CommissionService commissionService;
    // Shared with Stripe Dashboard endpoint signing secret.
    private final String webhookSecret;

    public CommissionStripeWebhookController(
            CommissionService commissionService,
            @Value("${stripe.webhook-secret:}") String webhookSecret) {
        this.commissionService = commissionService;
        this.webhookSecret = webhookSecret;
    }

    // Stripe posts here after hosted Checkout succeeds. JWT is not used.
    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        // Without a secret we cannot verify events, so refuse rather than process blindly.
        if (!StringUtils.hasText(webhookSecret)) {
            log.error("[STRIPE WEBHOOK] stripe.webhook-secret is not configured");
            return ResponseEntity.internalServerError().body("Webhook not configured");
        }

        Event event;
        try {
            // Verifies signature before any DB write.
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            log.error("[STRIPE WEBHOOK] Invalid signature: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid signature");
        } catch (Exception e) {
            log.error("[STRIPE WEBHOOK] Failed to parse event: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid payload");
        }

        log.info("[STRIPE WEBHOOK] Received event: {}", event.getType());

        // Main post-payment hop when buyer completes Stripe Checkout for a commission.
        // Other event types are acknowledged but ignored.
        if ("checkout.session.completed".equals(event.getType())) {
            try {
                // Parse raw JSON so metadata fields are easy to read without Stripe SDK casting.
                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(payload);
                JsonNode data = root.path("data").path("object");
                JsonNode metadata = data.path("metadata");

                // Ignore shop sessions that share the same Stripe account.
                String paymentType = text(metadata, "paymentType");
                if (paymentType != null && !"COMMISSION".equalsIgnoreCase(paymentType)) {
                    log.info("[STRIPE WEBHOOK] Ignoring non-commission paymentType={}", paymentType);
                    return ResponseEntity.ok("Received");
                }

                // Prefer commissionId. Fall back to referenceId for older sessions.
                String commissionIdStr = text(metadata, "commissionId");
                if (commissionIdStr == null) {
                    commissionIdStr = text(metadata, "referenceId");
                }
                // Acknowledge without retry when we cannot map the session to a commission.
                if (commissionIdStr == null) {
                    log.warn("[STRIPE WEBHOOK] No commissionId in session metadata");
                    return ResponseEntity.ok("Received");
                }

                Long commissionId = Long.parseLong(commissionIdStr);
                String sessionId = text(data, "id");
                // Commission paid hop. Unlike shop, there is no order-service create first.
                // markPaidFromWebhook sets In Progress, stores session id, then emails the customer.
                commissionService.markPaidFromWebhook(commissionId, sessionId);
                log.info("[STRIPE WEBHOOK] Commission #{} marked paid", commissionId);
            } catch (Exception e) {
                // Non-2xx tells Stripe to retry until markPaidFromWebhook succeeds.
                log.error("[STRIPE WEBHOOK] Failed to process checkout.session.completed: {}",
                        e.getMessage());
                return ResponseEntity.internalServerError().body("Processing failed");
            }
        }

        // Stripe expects a quick 2xx ack for events we do not handle.
        return ResponseEntity.ok("Received");
    }

    // Safe text extract from a metadata or session JSON node.
    private static String text(JsonNode node, String field) {
        if (node == null || node.isMissingNode() || !node.has(field) || node.get(field).isNull()) {
            return null;
        }
        String value = node.get(field).asText();
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
