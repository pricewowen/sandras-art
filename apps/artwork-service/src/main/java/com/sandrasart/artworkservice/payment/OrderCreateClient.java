package com.sandrasart.artworkservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

// Outbound hop from Stripe webhook to order-service internal create endpoint.
// Called before artwork shopStatus becomes sold so a failed create never leaves a sold listing.
@Component
public class OrderCreateClient {

    private static final Logger log = LoggerFactory.getLogger(OrderCreateClient.class);
    private static final int CONNECT_TIMEOUT_MS = 10_000;
    private static final int READ_TIMEOUT_MS = 30_000;

    // Base URL such as http://localhost:8084 or the Docker service name.
    private final String orderServiceBaseUrl;
    // Shared secret header so order-service trusts this internal call.
    private final String internalSharedSecret;
    private final RestTemplate restTemplate;

    public OrderCreateClient(
            @Value("${order.service.url:http://localhost:8084}") String orderServiceBaseUrl,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.orderServiceBaseUrl = trimTrailingSlash(orderServiceBaseUrl);
        this.internalSharedSecret = internalSharedSecret;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(CONNECT_TIMEOUT_MS);
        factory.setReadTimeout(READ_TIMEOUT_MS);
        this.restTemplate = new RestTemplate(factory);
    }

    // Called from StripeWebhookController after metadata is parsed and artwork row is loaded.
    // Runs before the local sold update. Failure throws and becomes webhook 500 so Stripe retries.
    public void createShopOrder(
            Long artworkId,
            String artworkTitle,
            BigDecimal totalAmount,
            String firstName,
            String lastName,
            String email,
            String phone,
            String fulfillmentMethod,
            String addressLine1,
            String addressLine2,
            String fulfillmentNotes) {

        // Throw so StripeWebhookController returns 500 and Stripe retries the event.
        if (!StringUtils.hasText(internalSharedSecret)) {
            throw new IllegalStateException("INTERNAL_SERVICE_SECRET is not configured");
        }
        if (artworkId == null) {
            throw new IllegalArgumentException("artworkId is required");
        }
        if (!StringUtils.hasText(email)) {
            throw new IllegalArgumentException("email is required");
        }
        if (!StringUtils.hasText(firstName) || !StringUtils.hasText(lastName)) {
            throw new IllegalArgumentException("firstName and lastName are required");
        }
        if (totalAmount == null) {
            throw new IllegalArgumentException("totalAmount is required");
        }

        // Peer path on order-service :8084. Gateway DenyInternalPathsFilter blocks browsers from this URL.
        // order-service SecurityConfig permits this path when X-Internal-Secret matches.
        String url = orderServiceBaseUrl + "/api/v1/orders/internal";

        // JSON body mirrors Checkout metadata. OrderController maps it into ShopOrder then emails.
        Map<String, Object> body = new HashMap<>();
        body.put("firstName", firstName.trim());
        body.put("lastName", lastName.trim());
        body.put("email", email.trim());
        // Optional contact and ship fields. Omitted keys mean order-service leaves those columns null.
        if (StringUtils.hasText(phone)) {
            body.put("phone", phone.trim());
        }
        if (StringUtils.hasText(fulfillmentMethod)) {
            // Lowercase pickup or ship so order-service status logic compares consistently.
            body.put("fulfillmentMethod", fulfillmentMethod.trim().toLowerCase());
        }
        if (StringUtils.hasText(addressLine1)) {
            body.put("addressLine1", addressLine1.trim());
        }
        if (StringUtils.hasText(addressLine2)) {
            body.put("addressLine2", addressLine2.trim());
        }
        if (StringUtils.hasText(fulfillmentNotes)) {
            body.put("fulfillmentNotes", fulfillmentNotes.trim());
        }
        // Links the order row back to the sold artwork for admin inbox and account history.
        body.put("artworkId", artworkId);
        body.put("artworkTitle",
                StringUtils.hasText(artworkTitle) ? artworkTitle.trim() : ("Artwork #" + artworkId));
        // CAD dollars. order-service stores the same scale as artwork price.
        body.put("totalAmount", totalAmount);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        // Must match order-service app.internal.shared-secret.
        headers.set("X-Internal-Secret", internalSharedSecret);

        // POST hop to order-service. Failure surfaces as webhook 500.
        ResponseEntity<String> response = restTemplate.postForEntity(
                url, new HttpEntity<>(body, headers), String.class);

        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new IllegalStateException(
                    "order-service returned " + response.getStatusCode().value());
        }
        log.info("[ORDER CLIENT] Created/ensured shop order for artwork #{}", artworkId);
    }

    // Default order-service base URL when env var is unset.
    private static String trimTrailingSlash(String url) {
        if (url == null || url.isBlank()) {
            return "http://localhost:8084";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
