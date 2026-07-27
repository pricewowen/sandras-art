package com.sandrasart.payment;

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

import java.math.BigDecimal;
import java.util.Map;
import java.util.Objects;
import java.util.function.Consumer;

/**
 * Shared Stripe Checkout Sessions create helper for artwork and commission adapters.
 */
public final class StripeCheckoutSessions {

    private static final Logger log = LoggerFactory.getLogger(StripeCheckoutSessions.class);
    private static final String STRIPE_CHECKOUT_URL = "https://api.stripe.com/v1/checkout/sessions";
    private static final int CONNECT_TIMEOUT_MS = 10_000;
    private static final int READ_TIMEOUT_MS = 30_000;
    private static final int METADATA_MAX_LEN = 500;

    private StripeCheckoutSessions() {
    }

    /** Result of a create-session call. */
    public record SessionResult(boolean success, String checkoutUrl, String message) {
        public static SessionResult ok(String url) {
            return new SessionResult(true, url, "Redirecting to Stripe Checkout");
        }

        public static SessionResult fail(String message) {
            return new SessionResult(false, null, message);
        }
    }

    /**
     * Creates a CAD card Checkout Session.
     *
     * @param stripeSecretKey Stripe secret key
     * @param amountCad       amount in CAD dollars
     * @param productName     line item product name
     * @param successUrl      full success URL (caller appends query params)
     * @param cancelUrl       full cancel URL
     * @param customerEmail   optional Stripe customer_email
     * @param metadataWriter  adds metadata[...] keys via {@link #addMetadata}
     * @param logReference    id used only in log lines
     */
    public static SessionResult createCadCardSession(
            String stripeSecretKey,
            BigDecimal amountCad,
            String productName,
            String successUrl,
            String cancelUrl,
            String customerEmail,
            Consumer<MultiValueMap<String, String>> metadataWriter,
            String logReference) {
        if (!StringUtils.hasText(stripeSecretKey)) {
            log.error("[STRIPE] STRIPE_SECRET_KEY is not configured");
            return SessionResult.fail("Stripe secret key is not configured");
        }
        Objects.requireNonNull(amountCad, "amountCad");
        Objects.requireNonNull(productName, "productName");
        Objects.requireNonNull(successUrl, "successUrl");
        Objects.requireNonNull(cancelUrl, "cancelUrl");

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            headers.setBasicAuth(stripeSecretKey, "");

            long amountInCents = amountCad.multiply(BigDecimal.valueOf(100)).longValue();

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("payment_method_types[]", "card");
            body.add("mode", "payment");
            body.add("line_items[0][price_data][currency]", "cad");
            body.add("line_items[0][price_data][unit_amount]", String.valueOf(amountInCents));
            body.add("line_items[0][price_data][product_data][name]", productName);
            body.add("line_items[0][quantity]", "1");
            body.add("success_url", successUrl);
            body.add("cancel_url", cancelUrl);

            if (StringUtils.hasText(customerEmail)) {
                body.add("customer_email", customerEmail.trim());
            }
            if (metadataWriter != null) {
                metadataWriter.accept(body);
            }

            RestTemplate restTemplate = restTemplate();
            HttpEntity<MultiValueMap<String, String>> entity = new HttpEntity<>(body, headers);

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(STRIPE_CHECKOUT_URL, entity, Map.class);

            if (response == null || !response.containsKey("url")) {
                log.error("[STRIPE] Checkout session response missing URL for reference {}", logReference);
                return SessionResult.fail("Stripe checkout initialization failed");
            }

            String checkoutUrl = (String) response.get("url");
            log.info("[STRIPE] Checkout session created for reference {}", logReference);
            return SessionResult.ok(checkoutUrl);
        } catch (Exception e) {
            log.error("[STRIPE] Failed to create checkout session for reference {}: {}",
                    logReference, e.getMessage());
            return SessionResult.fail("Stripe checkout failed: " + e.getMessage());
        }
    }

    /** Stripe metadata values are capped at 500 characters per key. */
    public static void addMetadata(MultiValueMap<String, String> body, String key, String value) {
        if (!StringUtils.hasText(value)) {
            return;
        }
        String trimmed = value.trim();
        if (trimmed.length() > METADATA_MAX_LEN) {
            trimmed = trimmed.substring(0, METADATA_MAX_LEN);
        }
        body.add("metadata[" + key + "]", trimmed);
    }

    private static RestTemplate restTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(CONNECT_TIMEOUT_MS);
        factory.setReadTimeout(READ_TIMEOUT_MS);
        return new RestTemplate(factory);
    }
}
