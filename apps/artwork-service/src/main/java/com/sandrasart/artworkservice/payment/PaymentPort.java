package com.sandrasart.artworkservice.payment;

// Port interface for payment processing — implementations are swapped via Spring bean
public interface PaymentPort {

    // Initiates a checkout session and returns the result (URL or stub response)
    CheckoutResult initiateCheckout(PaymentRequest request);
}
