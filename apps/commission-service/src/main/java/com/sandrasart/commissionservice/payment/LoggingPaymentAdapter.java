package com.sandrasart.commissionservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

// Stub checkout adapter for local/CI when APP_PAYMENTS_ALLOW_STUB=true and Stripe key is blank.
// Wired only by PaymentConfig. Commission caller may still mark paid locally without Stripe.
// No hosted URL. Webhook hop never runs on this path.
public class LoggingPaymentAdapter implements PaymentPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingPaymentAdapter.class);

    // Logs the intended charge then returns success with a blank checkoutUrl.
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        log.info("[PAYMENT STUB] Commission checkout type: {}, reference: {}, amount: CAD {}, customer: {}",
                request.getPaymentType(),
                request.getReferenceId(),
                request.getAmount(),
                request.getCustomerEmail());
        return CheckoutResult.stub(
                "Payment recorded locally. Add STRIPE_SECRET_KEY to enable Stripe Checkout.");
    }
}
