package com.sandrasart.artworkservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

// Logging stub — used when stripe.secret-key is unset (local/CI without Stripe)
public class LoggingPaymentAdapter implements PaymentPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingPaymentAdapter.class);

    // Logs the payment intent and returns a mock success result — no real transaction is created
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        log.info("[PAYMENT STUB] Checkout initiated — type: {}, reference: {}, amount: CAD {}, customer: {}",
                request.getPaymentType(),
                request.getReferenceId(),
                request.getAmount(),
                request.getCustomerEmail());
        return CheckoutResult.stub(
                "Online checkout is not configured yet. Add STRIPE_SECRET_KEY to enable Stripe.");
    }
}
