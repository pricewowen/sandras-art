package com.sandrasart.artworkservice.payment;

// Checkout port. StripePaymentAdapter or LoggingPaymentAdapter wired by PaymentConfig
public interface PaymentPort {

    // Starts checkout from PaymentRequest, returns hosted Stripe URL or stub message
    CheckoutResult initiateCheckout(PaymentRequest request);
}
