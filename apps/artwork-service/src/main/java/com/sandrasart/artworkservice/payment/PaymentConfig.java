package com.sandrasart.artworkservice.payment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

/**
 * Stripe when STRIPE_SECRET_KEY is set; otherwise a no-charge logging stub for local/CI.
 */
@Configuration
public class PaymentConfig {

    @Bean
    public PaymentPort paymentPort(
            @Value("${stripe.secret-key:}") String stripeSecretKey,
            @Value("${stripe.success-url:http://localhost:3000/checkout/success}") String successUrl,
            @Value("${stripe.cancel-url:http://localhost:3000/checkout/cancel}") String cancelUrl) {
        if (StringUtils.hasText(stripeSecretKey)) {
            return new StripePaymentAdapter(stripeSecretKey, successUrl, cancelUrl);
        }
        return new LoggingPaymentAdapter();
    }
}
