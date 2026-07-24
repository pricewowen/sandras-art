package com.sandrasart.commissionservice.payment;

// Checkout port. StripePaymentAdapter or LoggingPaymentAdapter from PaymentConfig.
// CommissionService calls initiateCheckout on the checkout hop.
public interface PaymentPort {

    // Starts hosted Stripe Checkout or returns a local stub result.
    CheckoutResult initiateCheckout(PaymentRequest request);
}
