package com.sandrasart.artworkservice.payment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

// Selects real Stripe checkout or logging stub based on stripe.secret-key.
@Configuration
public class PaymentConfig {

    // Single PaymentPort bean injected into ArtworkController.
    @Bean
    public PaymentPort paymentPort(
            @Value("${stripe.secret-key:}") String stripeSecretKey,
            @Value("${stripe.success-url:http://localhost:3000/checkout/success}") String successUrl,
            @Value("${stripe.cancel-url:http://localhost:3000/checkout/cancel}") String cancelUrl) {
        if (StringUtils.hasText(stripeSecretKey)) {
            // Production path: checkout POST goes to Stripe API.
            // successUrl and cancelUrl become the browser return pages after Stripe Checkout.
            return new StripePaymentAdapter(stripeSecretKey, successUrl, cancelUrl);
        }
        // Local path: no Stripe, no webhook, no order-service trigger from payment.
        return new LoggingPaymentAdapter();
    }
}
