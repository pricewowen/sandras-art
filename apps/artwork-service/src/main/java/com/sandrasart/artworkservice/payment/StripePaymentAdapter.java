package com.sandrasart.artworkservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

// Real checkout adapter. Created by PaymentConfig when stripe.secret-key is set.
// Hop overview: ArtworkController builds PaymentRequest, this posts to Stripe, buyer pays,
// then StripeWebhookController marks sold and OrderCreateClient creates the shop order.
public class StripePaymentAdapter implements PaymentPort {

    private static final Logger log = LoggerFactory.getLogger(StripePaymentAdapter.class);
    // Stripe Checkout Sessions REST endpoint.
    private static final String STRIPE_CHECKOUT_URL = "https://api.stripe.com/v1/checkout/sessions";
    private static final int CONNECT_TIMEOUT_MS = 10_000;
    private static final int READ_TIMEOUT_MS = 30_000;

    private final String stripeSecretKey;
    // Buyer returns here after payment. id query param helps webhook fallback lookup.
    private final String successUrl;
    // Buyer returns here when they cancel on the Stripe hosted page.
    private final String cancelUrl;
    private final RestTemplate restTemplate;

    public StripePaymentAdapter(String stripeSecretKey, String successUrl, String cancelUrl) {
        this.stripeSecretKey = stripeSecretKey;
        this.successUrl = successUrl;
        this.cancelUrl = cancelUrl;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(CONNECT_TIMEOUT_MS);
        factory.setReadTimeout(READ_TIMEOUT_MS);
        this.restTemplate = new RestTemplate(factory);
    }

    // Checkout hop. Builds Stripe session, stores metadata for webhook, returns hosted URL.
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        if (!StringUtils.hasText(stripeSecretKey)) {
            log.error("[STRIPE] STRIPE_SECRET_KEY is not configured");
            return new CheckoutResult(false, null, "Stripe secret key is not configured");
        }
        try {
            HttpHeaders headers = new HttpHeaders();
            // Stripe Checkout Sessions API expects form-urlencoded bodies.
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            // Secret key is sent as HTTP Basic username with an empty password.
            headers.setBasicAuth(stripeSecretKey, "");

            // Stripe expects amount in cents.
            long amountInCents = request.getAmount()
                    .multiply(java.math.BigDecimal.valueOf(100)).longValue();

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("payment_method_types[]", "card");
            body.add("mode", "payment");
            // Shop catalog prices are CAD.
            body.add("line_items[0][price_data][currency]", "cad");
            body.add("line_items[0][price_data][unit_amount]", String.valueOf(amountInCents));
            body.add("line_items[0][price_data][product_data][name]", request.getDescription());
            body.add("line_items[0][quantity]", "1");
            // Append artwork id so webhook can recover the reference if metadata is missing.
            body.add("success_url", successUrl + "?id=" + request.getReferenceId());
            body.add("cancel_url", cancelUrl + "?id=" + request.getReferenceId());

            // Metadata round trip: webhook reads these to mark sold and create order.
            body.add("metadata[artworkId]", request.getReferenceId());
            body.add("metadata[referenceId]", request.getReferenceId());
            body.add("metadata[paymentType]",
                    request.getPaymentType() != null ? request.getPaymentType() : "SHOP");

            if (request.getCustomerEmail() != null && !request.getCustomerEmail().isBlank()) {
                // Prefills Stripe Checkout and can appear on the completed session object.
                body.add("customer_email", request.getCustomerEmail());
                addMetadata(body, "customerEmail", request.getCustomerEmail());
            }
            // Buyer and fulfillment fields copied into session metadata for order-service hop.
            addMetadata(body, "firstName", request.getFirstName());
            addMetadata(body, "lastName", request.getLastName());
            addMetadata(body, "phone", request.getPhone());
            addMetadata(body, "artworkTitle", request.getDescription());
            if (request.getAmount() != null) {
                addMetadata(body, "totalAmount", request.getAmount().toPlainString());
            }
            if (StringUtils.hasText(request.getFulfillmentMethod())) {
                addMetadata(body, "fulfillmentMethod",
                        request.getFulfillmentMethod().trim().toLowerCase());
            }
            addMetadata(body, "addressLine1", request.getAddressLine1());
            addMetadata(body, "addressLine2", request.getAddressLine2());
            addMetadata(body, "fulfillmentNotes", request.getFulfillmentNotes());

            HttpEntity<MultiValueMap<String, String>> entity = new HttpEntity<>(body, headers);

            // POST to Stripe API. No local DB write until webhook fires.
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(
                    STRIPE_CHECKOUT_URL, entity, Map.class);

            if (response == null || !response.containsKey("url")) {
                log.error("[STRIPE] Checkout session response missing URL for reference {}",
                        request.getReferenceId());
                return new CheckoutResult(false, null, "Stripe checkout initialization failed");
            }

            // Hosted Checkout URL the frontend redirects the buyer to.
            String checkoutUrl = (String) response.get("url");
            log.info("[STRIPE] Checkout session created for reference {}", request.getReferenceId());
            return new CheckoutResult(true, checkoutUrl, "Redirecting to Stripe Checkout");
        } catch (Exception e) {
            log.error("[STRIPE] Failed to create checkout session for reference {}: {}",
                    request.getReferenceId(), e.getMessage());
            return new CheckoutResult(false, null, "Stripe checkout failed: " + e.getMessage());
        }
    }

    // Stripe metadata values are capped at 500 characters per key.
    private static void addMetadata(MultiValueMap<String, String> body, String key, String value) {
        if (!StringUtils.hasText(value)) {
            return;
        }
        String trimmed = value.trim();
        if (trimmed.length() > 500) {
            trimmed = trimmed.substring(0, 500);
        }
        body.add("metadata[" + key + "]", trimmed);
    }
}
