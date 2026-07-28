package com.sandrasart.commissionservice.payment;

// Response from PaymentPort back to commission checkout.
// Real Stripe sets checkoutUrl. Stub leaves it blank then markPaid may run.
public class CheckoutResult {

    // False when Stripe call failed or secret key was missing.
    private boolean success;
    // Hosted Stripe URL for the browser redirect. Null on stub success.
    private String checkoutUrl;
    // Human message for API responses or error bodies.
    private String message;

    public CheckoutResult() {}

    public CheckoutResult(boolean success, String checkoutUrl, String message) {
        this.success = success;
        this.checkoutUrl = checkoutUrl;
        this.message = message;
    }

    // Local demo path when stripe.secret-key is unset. success true so controller returns 200.
    public static CheckoutResult stub(String message) {
        return new CheckoutResult(true, null, message);
    }

    public boolean isSuccess() { return success; }
    public String getCheckoutUrl() { return checkoutUrl; }
    public String getMessage() { return message; }
}
