package com.sandrasart.artworkservice.payment;

// DTO representing the result of a payment checkout initiation
public class CheckoutResult {

    // Whether the checkout was successfully initiated
    private boolean success;

    // Hosted checkout URL to redirect the customer (Stripe); null for stub
    private String checkoutUrl;

    // Human-readable message for logging or client display
    private String message;

    public CheckoutResult() {}

    public CheckoutResult(boolean success, String checkoutUrl, String message) {
        this.success = success;
        this.checkoutUrl = checkoutUrl;
        this.message = message;
    }

    // Returns a stub success result with no real checkout URL
    public static CheckoutResult stub(String message) {
        return new CheckoutResult(true, null, message);
    }

    public boolean isSuccess() { return success; }
    public String getCheckoutUrl() { return checkoutUrl; }
    public String getMessage() { return message; }

    public void setSuccess(boolean success) { this.success = success; }
    public void setCheckoutUrl(String checkoutUrl) { this.checkoutUrl = checkoutUrl; }
    public void setMessage(String message) { this.message = message; }
}
