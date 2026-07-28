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

// Shared Stripe Checkout Sessions create for artwork-service and commission-service adapters.
// Adapters own metadata keys. This class owns the form POST to api.stripe.com.
public final class StripeCheckoutSessions {

    private static final Logger log = LoggerFactory.getLogger(StripeCheckoutSessions.class);
    // Stripe Checkout Sessions API. Form-urlencoded body, Basic auth with secret key.
    private static final String STRIPE_CHECKOUT_URL = "https://api.stripe.com/v1/checkout/sessions";
    private static final int CONNECT_TIMEOUT_MS = 10_000;
    private static final int READ_TIMEOUT_MS = 30_000;
    // Stripe rejects metadata values longer than 500 characters per key.
    private static final int METADATA_MAX_LEN = 500;

    private StripeCheckoutSessions() {
    }

    // Returned to PaymentPort adapters. success false means no hosted URL for the browser.
    public record SessionResult(boolean success, String checkoutUrl, String message) {
        // Stripe returned a hosted checkout URL the frontend can redirect to.
        public static SessionResult ok(String url) {
            return new SessionResult(true, url, "Redirecting to Stripe Checkout");
        }

        // Stripe call failed or response lacked url. Message goes back to the API client.
        public static SessionResult fail(String message) {
            return new SessionResult(false, null, message);
        }
    }

    // Creates a one-time CAD card Checkout Session. Callers pass full success/cancel URLs.
    // metadataWriter adds metadata[key] rows that the webhook later reads after payment.
    // logReference is only for log lines (artwork id or commission id), not sent as a Stripe field.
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
            // Stripe Basic auth uses the secret key as username and an empty password.
            headers.setBasicAuth(stripeSecretKey, "");

            // Stripe unit_amount is integer cents. CAD dollars from the service become cents here.
            long amountInCents = amountCad.multiply(BigDecimal.valueOf(100)).longValue();

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("payment_method_types[]", "card");
            // One-time payment, not subscription or setup mode.
            body.add("mode", "payment");
            body.add("line_items[0][price_data][currency]", "cad");
            body.add("line_items[0][price_data][unit_amount]", String.valueOf(amountInCents));
            body.add("line_items[0][price_data][product_data][name]", productName);
            body.add("line_items[0][quantity]", "1");
            body.add("success_url", successUrl);
            body.add("cancel_url", cancelUrl);

            // Prefills email on the hosted Checkout page when the shopper already typed one.
            if (StringUtils.hasText(customerEmail)) {
                body.add("customer_email", customerEmail.trim());
            }
            // Adapter supplies shop or commission metadata for the webhook hop.
            if (metadataWriter != null) {
                metadataWriter.accept(body);
            }

            RestTemplate restTemplate = restTemplate();
            HttpEntity<MultiValueMap<String, String>> entity = new HttpEntity<>(body, headers);

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(STRIPE_CHECKOUT_URL, entity, Map.class);

            // Hosted checkout URL is required. Without it the browser cannot redirect.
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

    // Adds one metadata[key] form field. Skips blank values. Truncates to Stripe's 500-char cap.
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

    // Fresh RestTemplate per call so connect/read timeouts stay fixed for Stripe.
    private static RestTemplate restTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(CONNECT_TIMEOUT_MS);
        factory.setReadTimeout(READ_TIMEOUT_MS);
        return new RestTemplate(factory);
    }
}
