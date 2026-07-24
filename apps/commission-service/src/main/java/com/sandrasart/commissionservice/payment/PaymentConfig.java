package com.sandrasart.commissionservice.payment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

// Selects real Stripe checkout or logging stub based on stripe.secret-key.
@Configuration
public class PaymentConfig {

    // Wires PaymentPort once at startup. Secret present becomes Stripe, else stub.
    @Bean
    public PaymentPort paymentPort(
            @Value("${stripe.secret-key:}") String stripeSecretKey,
            @Value("${stripe.success-url:http://localhost:3000/checkout/success}") String successUrl,
            @Value("${stripe.cancel-url:http://localhost:3000/checkout/cancel}") String cancelUrl) {
        if (StringUtils.hasText(stripeSecretKey)) {
            // Real checkout hop path for production and staging.
            return new StripePaymentAdapter(stripeSecretKey, successUrl, cancelUrl);
        }
        // Local demos. Caller may mark paid only when allow-stub is true.
        return new LoggingPaymentAdapter();
    }
}
