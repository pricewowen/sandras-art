package com.sandrasart.commissionservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

// Selects which PaymentPort bean commission checkout gets at startup.
// Real Stripe when STRIPE_SECRET_KEY is set. Explicit LoggingPaymentAdapter only when
// APP_PAYMENTS_ALLOW_STUB=true. Never silently stubs. Azure must set STRIPE_SECRET_KEY.
@Configuration
public class PaymentConfig {

    private static final Logger log = LoggerFactory.getLogger(PaymentConfig.class);

    @Bean
    public PaymentPort paymentPort(
            @Value("${stripe.secret-key:}") String stripeSecretKey,
            @Value("${stripe.webhook-secret:}") String stripeWebhookSecret,
            @Value("${stripe.success-url:http://localhost:3000/checkout/success}") String successUrl,
            @Value("${stripe.cancel-url:http://localhost:3000/checkout/cancel}") String cancelUrl,
            @Value("${app.payments.allow-stub:false}") boolean allowStub) {
        if (StringUtils.hasText(stripeSecretKey)) {
            // Checkout can charge without a webhook secret, but paid status is never applied.
            if (!StringUtils.hasText(stripeWebhookSecret)) {
                log.error(
                        "[STRIPE] STRIPE_SECRET_KEY is set but STRIPE_WEBHOOK_SECRET is blank. "
                                + "Paid Checkout will redirect to success without marking commissions paid or sending emails. "
                                + "Local: run scripts/stripe-listen.ps1 and paste the printed whsec_ into .env, "
                                + "then restart this service. Azure: set the Dashboard endpoint signing secret.");
            }
            // Live Checkout. Success/cancel URLs come from env (local :3000 or Azure frontend).
            return new StripePaymentAdapter(stripeSecretKey, successUrl, cancelUrl);
        }
        if (allowStub) {
            // Local/CI only. Set APP_PAYMENTS_ALLOW_STUB=true in .env. Never set true in Azure.
            return new LoggingPaymentAdapter();
        }
        // Fail closed so a misconfigured Azure deploy does not pretend checkout works.
        throw new IllegalStateException(
                "STRIPE_SECRET_KEY is required. For local stub checkout set APP_PAYMENTS_ALLOW_STUB=true.");
    }
}
