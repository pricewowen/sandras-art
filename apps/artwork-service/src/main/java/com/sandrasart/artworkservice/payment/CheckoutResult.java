package com.sandrasart.artworkservice.payment;

// Response from PaymentPort back to ArtworkController checkout endpoint.
public class CheckoutResult {

    // True when session was created or stub accepted the request.
    private boolean success;

    // Stripe hosted checkout URL. Null when LoggingPaymentAdapter stub is active.
    private String checkoutUrl;

    // Client display or log message.
    private String message;

    public CheckoutResult() {}

    public CheckoutResult(boolean success, String checkoutUrl, String message) {
        this.success = success;
        this.checkoutUrl = checkoutUrl;
        this.message = message;
    }

    // Stub path when Stripe is not configured.
    // success is true so the controller returns 200, but checkoutUrl stays null.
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
