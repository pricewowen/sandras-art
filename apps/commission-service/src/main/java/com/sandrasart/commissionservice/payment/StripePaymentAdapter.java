package com.sandrasart.commissionservice.payment;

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

// Real Stripe Checkout for commission acceptance payment.
// Client redirects to the returned URL. Paid status comes from the webhook hop.
public class StripePaymentAdapter implements PaymentPort {

    private static final Logger log = LoggerFactory.getLogger(StripePaymentAdapter.class);
    private static final String STRIPE_CHECKOUT_URL = "https://api.stripe.com/v1/checkout/sessions";
    private static final int CONNECT_TIMEOUT_MS = 10_000;
    private static final int READ_TIMEOUT_MS = 30_000;

    private final String stripeSecretKey;
    private final String successUrl;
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
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            // Stripe secret key as Basic auth username with empty password.
            headers.setBasicAuth(stripeSecretKey, "");

            // Offer amounts are CAD dollars. Stripe expects integer cents.
            long amountInCents = request.getAmount()
                    .multiply(java.math.BigDecimal.valueOf(100)).longValue();

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("payment_method_types[]", "card");
            body.add("mode", "payment");
            body.add("line_items[0][price_data][currency]", "cad");
            body.add("line_items[0][price_data][unit_amount]", String.valueOf(amountInCents));
            body.add("line_items[0][price_data][product_data][name]", request.getDescription());
            body.add("line_items[0][quantity]", "1");
            // Prefer public code on return URLs so the frontend can show SR… labels.
            String returnId = StringUtils.hasText(request.getPublicCode())
                    ? request.getPublicCode()
                    : request.getReferenceId();
            body.add("success_url", successUrl + "?id=" + returnId);
            body.add("cancel_url", cancelUrl + "?id=" + returnId);

            // Webhook looks up commissionId then marks paid. paymentType filters shop events.
            body.add("metadata[commissionId]", request.getReferenceId());
            body.add("metadata[referenceId]", request.getReferenceId());
            body.add("metadata[paymentType]", "COMMISSION");
            if (StringUtils.hasText(request.getPublicCode())) {
                addMetadata(body, "publicCode", request.getPublicCode());
            }
            if (request.getCustomerEmail() != null && !request.getCustomerEmail().isBlank()) {
                body.add("customer_email", request.getCustomerEmail());
                addMetadata(body, "customerEmail", request.getCustomerEmail());
            }
            addMetadata(body, "firstName", request.getFirstName());
            addMetadata(body, "lastName", request.getLastName());
            if (request.getAmount() != null) {
                addMetadata(body, "totalAmount", request.getAmount().toPlainString());
            }

            HttpEntity<MultiValueMap<String, String>> entity = new HttpEntity<>(body, headers);

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(
                    STRIPE_CHECKOUT_URL, entity, Map.class);

            if (response == null || !response.containsKey("url")) {
                log.error("[STRIPE] Checkout session response missing URL for commission {}",
                        request.getReferenceId());
                return new CheckoutResult(false, null, "Stripe checkout initialization failed");
            }

            String checkoutUrl = (String) response.get("url");
            log.info("[STRIPE] Checkout session created for commission {}", request.getReferenceId());
            return new CheckoutResult(true, checkoutUrl, "Redirecting to Stripe Checkout");
        } catch (Exception e) {
            log.error("[STRIPE] Failed to create checkout session for commission {}: {}",
                    request.getReferenceId(), e.getMessage());
            return new CheckoutResult(false, null, "Stripe checkout failed: " + e.getMessage());
        }
    }

    // Stripe metadata values are capped at 500 characters.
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
