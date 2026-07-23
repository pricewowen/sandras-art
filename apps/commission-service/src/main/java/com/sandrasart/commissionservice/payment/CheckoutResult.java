package com.sandrasart.commissionservice.payment;

// Response from PaymentPort back to commission checkout.
public class CheckoutResult {

    private boolean success;
    private String checkoutUrl;
    private String message;

    public CheckoutResult() {}

    public CheckoutResult(boolean success, String checkoutUrl, String message) {
        this.success = success;
        this.checkoutUrl = checkoutUrl;
        this.message = message;
    }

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
