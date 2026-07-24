package com.sandrasart.artworkservice.payment;

// Checkout port. StripePaymentAdapter or LoggingPaymentAdapter wired by PaymentConfig.
// ArtworkController calls initiateCheckout after shop availability checks pass.
public interface PaymentPort {

    // Starts checkout from PaymentRequest, returns hosted Stripe URL or stub message.
    CheckoutResult initiateCheckout(PaymentRequest request);
}
