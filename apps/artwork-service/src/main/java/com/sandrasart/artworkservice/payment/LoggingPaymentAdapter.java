package com.sandrasart.artworkservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

// Stub checkout adapter used when stripe.secret-key is unset (local or CI).
public class LoggingPaymentAdapter implements PaymentPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingPaymentAdapter.class);

    // No Stripe call. Logs intent and returns stub so checkout endpoint still responds.
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        log.info("[PAYMENT STUB] Checkout initiated type: {}, reference: {}, amount: CAD {}, customer: {}",
                request.getPaymentType(),
                request.getReferenceId(),
                request.getAmount(),
                request.getCustomerEmail());
        // No hosted URL. Webhook and order-service hops never run without real Stripe.
        return CheckoutResult.stub(
                "Online checkout is not configured yet. Add STRIPE_SECRET_KEY to enable Stripe.");
    }
}
