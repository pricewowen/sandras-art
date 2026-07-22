package com.sandrasart.artworkservice.payment;

// DTO representing the result of a payment checkout initiation
public class CheckoutResult {

    // Whether the checkout was successfully initiated
    private boolean success;

    // Hosted checkout URL to redirect the customer (Stripe); null for stub/Helcim
    private String checkoutUrl;

    // HelcimPay.js session token; null for Stripe/stub
    private String checkoutToken;

    // Helcim secret token for client-side validation after pay; null for Stripe/stub
    private String secretToken;

    // Human-readable message for logging or client display
    private String message;

    public CheckoutResult() {}

    public CheckoutResult(boolean success, String checkoutUrl, String message) {
        this(success, checkoutUrl, null, null, message);
    }

    public CheckoutResult(boolean success, String checkoutUrl, String checkoutToken, String message) {
        this(success, checkoutUrl, checkoutToken, null, message);
    }

    public CheckoutResult(boolean success, String checkoutUrl, String checkoutToken,
                          String secretToken, String message) {
        this.success = success;
        this.checkoutUrl = checkoutUrl;
        this.checkoutToken = checkoutToken;
        this.secretToken = secretToken;
        this.message = message;
    }

    // Returns a stub success result with no real checkout URL
    public static CheckoutResult stub(String message) {
        return new CheckoutResult(true, null, null, null, message);
    }

    public static CheckoutResult helcimSession(String checkoutToken, String secretToken, String message) {
        return new CheckoutResult(true, null, checkoutToken, secretToken, message);
    }

    public boolean isSuccess() { return success; }
    public String getCheckoutUrl() { return checkoutUrl; }
    public String getCheckoutToken() { return checkoutToken; }
    public String getSecretToken() { return secretToken; }
    public String getMessage() { return message; }

    public void setSuccess(boolean success) { this.success = success; }
    public void setCheckoutUrl(String checkoutUrl) { this.checkoutUrl = checkoutUrl; }
    public void setCheckoutToken(String checkoutToken) { this.checkoutToken = checkoutToken; }
    public void setSecretToken(String secretToken) { this.secretToken = secretToken; }
    public void setMessage(String message) { this.message = message; }
}
