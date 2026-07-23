package com.sandrasart.commissionservice.payment;

// Checkout port. StripePaymentAdapter or LoggingPaymentAdapter from PaymentConfig.
public interface PaymentPort {

    CheckoutResult initiateCheckout(PaymentRequest request);
}
