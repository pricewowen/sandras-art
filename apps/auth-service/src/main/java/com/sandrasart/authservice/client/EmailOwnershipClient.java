package com.sandrasart.authservice.client;

import com.sandrasart.security.ServiceBaseUrls;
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
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

// Outbound hops that reassign order/commission ownership emails during confirm-email-change.
// Calls peer App Service origins directly (not the public gateway). Failures throw so auth aborts.
@Component
public class EmailOwnershipClient {

    private static final Logger log = LoggerFactory.getLogger(EmailOwnershipClient.class);
    private static final int CONNECT_TIMEOUT_MS = 10_000;
    private static final int READ_TIMEOUT_MS = 30_000;

    private final String orderServiceBaseUrl;
    private final String commissionServiceBaseUrl;
    private final String internalSharedSecret;
    private final RestTemplate restTemplate;

    public EmailOwnershipClient(
            @Value("${order.service.url:http://localhost:8084}") String orderServiceBaseUrl,
            @Value("${commission.service.url:http://localhost:8081}") String commissionServiceBaseUrl,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.orderServiceBaseUrl = ServiceBaseUrls.normalize(orderServiceBaseUrl, "http://localhost:8084");
        this.commissionServiceBaseUrl =
                ServiceBaseUrls.normalize(commissionServiceBaseUrl, "http://localhost:8081");
        this.internalSharedSecret = internalSharedSecret;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(CONNECT_TIMEOUT_MS);
        factory.setReadTimeout(READ_TIMEOUT_MS);
        this.restTemplate = new RestTemplate(factory);
    }

    // Reassigns shop_orders then commission_requests. Throws if either peer hop fails.
    // If orders succeed and commissions fail, reverses the order hop before rethrowing.
    public void reassignOwnershipEmail(String oldEmail, String newEmail) {
        if (!StringUtils.hasText(internalSharedSecret)) {
            throw new IllegalStateException("INTERNAL_SERVICE_SECRET is not configured");
        }
        if (!StringUtils.hasText(oldEmail) || !StringUtils.hasText(newEmail)) {
            throw new IllegalArgumentException("oldEmail and newEmail are required");
        }
        if (oldEmail.trim().equalsIgnoreCase(newEmail.trim())) {
            return;
        }

        String orderUrl = orderServiceBaseUrl + "/api/v1/orders/internal/reassign-email";
        String commissionUrl = commissionServiceBaseUrl + "/api/v1/commissions/internal/reassign-email";
        boolean ordersReassigned = false;
        try {
            postReassign(orderUrl, oldEmail, newEmail, "order");
            ordersReassigned = true;
            postReassign(commissionUrl, oldEmail, newEmail, "commission");
        } catch (RuntimeException ex) {
            if (ordersReassigned) {
                try {
                    postReassign(orderUrl, newEmail, oldEmail, "order");
                    log.warn(
                            "[EMAIL OWNERSHIP] Reversed order reassignment after commission failure {} -> {}",
                            newEmail,
                            oldEmail);
                } catch (RuntimeException reverseEx) {
                    log.error(
                            "[EMAIL OWNERSHIP] Failed to reverse order reassignment {} -> {} after commission failure",
                            newEmail,
                            oldEmail,
                            reverseEx);
                }
            }
            throw ex;
        }
    }

    private void postReassign(String url, String oldEmail, String newEmail, String label) {
        Map<String, Object> body = new HashMap<>();
        body.put("oldEmail", oldEmail.trim());
        body.put("newEmail", newEmail.trim());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Internal-Secret", internalSharedSecret);

        try {
            ResponseEntity<String> response =
                    restTemplate.postForEntity(url, new HttpEntity<>(body, headers), String.class);
            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new IllegalStateException(
                        label + "-service returned " + response.getStatusCode().value());
            }
            log.info("[EMAIL OWNERSHIP] Reassigned {} history {} -> {}", label, oldEmail, newEmail);
        } catch (RestClientException ex) {
            throw new IllegalStateException("Failed to reassign " + label + " email ownership", ex);
        }
    }
}
