package com.sandrasart.commissionservice.payment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

// Selects Stripe checkout, or an explicit local stub when APP_PAYMENTS_ALLOW_STUB=true.
// Never silently stubs when Stripe is unset — Azure must set STRIPE_SECRET_KEY.
@Configuration
public class PaymentConfig {

    @Bean
    public PaymentPort paymentPort(
            @Value("${stripe.secret-key:}") String stripeSecretKey,
            @Value("${stripe.success-url:http://localhost:3000/checkout/success}") String successUrl,
            @Value("${stripe.cancel-url:http://localhost:3000/checkout/cancel}") String cancelUrl,
            @Value("${app.payments.allow-stub:false}") boolean allowStub) {
        if (StringUtils.hasText(stripeSecretKey)) {
            return new StripePaymentAdapter(stripeSecretKey, successUrl, cancelUrl);
        }
        if (allowStub) {
            // Local/CI only. Set APP_PAYMENTS_ALLOW_STUB=true in .env — never in Azure.
            return new LoggingPaymentAdapter();
        }
        throw new IllegalStateException(
                "STRIPE_SECRET_KEY is required. For local stub checkout set APP_PAYMENTS_ALLOW_STUB=true.");
    }
}
