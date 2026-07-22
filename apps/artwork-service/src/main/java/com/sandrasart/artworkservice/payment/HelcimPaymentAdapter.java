package com.sandrasart.artworkservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

// Helcim payment adapter — calls HelcimPay.js initialize endpoint to create a hosted checkout session
@Component
@ConditionalOnProperty(name = "payment.mode", havingValue = "helcim")
public class HelcimPaymentAdapter implements PaymentPort {

    private static final Logger log = LoggerFactory.getLogger(HelcimPaymentAdapter.class);

    private final String helcimBaseUrl;
    private final String helcimApiToken;
    private final RestTemplate restTemplate;

    // Injects Helcim base URL and API token from environment
    public HelcimPaymentAdapter(
            @Value("${helcim.base-url:https://api.helcim.com/v2}") String helcimBaseUrl,
            @Value("${helcim.api-token}") String helcimApiToken) {
        this.helcimBaseUrl = helcimBaseUrl;
        this.helcimApiToken = helcimApiToken;
        this.restTemplate = new RestTemplate();
    }

    // Calls HelcimPay.js initialize endpoint and returns checkoutToken for frontend modal
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        try {
            String url = helcimBaseUrl + "/helcim-pay/initialize";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("api-token", helcimApiToken);

            // Build request body for HelcimPay.js initialize
            Map<String, Object> body = new HashMap<>();
            body.put("paymentType", "purchase");
            body.put("amount", request.getAmount());
            body.put("currency", "CAD");
            body.put("paymentMethod", "cc");
            // Fee Saver — processing fees passed through to buyer, Sandra keeps full amount
            body.put("feeSaver", true);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(url, entity, Map.class);

            if (response == null || !response.containsKey("checkoutToken")) {
                log.error("[HELCIM] Initialize response missing checkoutToken for reference {}",
                        request.getReferenceId());
                return new CheckoutResult(false, null, "Helcim checkout initialization failed");
            }

            String checkoutToken = (String) response.get("checkoutToken");
            log.info("[HELCIM] Checkout session created for {} reference {} — amount CAD {}",
                    request.getPaymentType(), request.getReferenceId(), request.getAmount());

            return new CheckoutResult(true, checkoutToken,
                    "Checkout session created — use checkoutToken to render HelcimPay.js modal");

        } catch (Exception e) {
            log.error("[HELCIM] Failed to create checkout session for reference {}: {}",
                    request.getReferenceId(), e.getMessage());
            return new CheckoutResult(false, null, "Payment service unavailable — please try again");
        }
    }
}
