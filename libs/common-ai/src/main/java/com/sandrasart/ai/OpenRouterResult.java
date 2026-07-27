package com.sandrasart.ai;

// Outcome of an OpenRouter chat completion. Never includes the API key.
// Controllers and desk helpers branch on status instead of catching thrown HTTP errors.
public record OpenRouterResult(Status status, String content, String detail) {

    // Closed set of outcomes OpenRouterClient can return.
    public enum Status {
        // content holds the model JSON string.
        OK,
        // AISettingsClient had no Key Vault key ready.
        NO_KEY,
        // OpenRouter returned a non-success HTTP status.
        HTTP_ERROR,
        // Response body or choices list had nothing usable.
        EMPTY_RESPONSE,
        // Unexpected client or network failure.
        EXCEPTION
    }

    // True when callers can safely parse content as the model reply.
    public boolean isOk() {
        return status == Status.OK && content != null && !content.isBlank();
    }

    // Success factory. detail stays null.
    public static OpenRouterResult ok(String content) {
        return new OpenRouterResult(Status.OK, content, null);
    }

    // Failure factory. content stays null. detail is safe for logs and UI messages.
    public static OpenRouterResult fail(Status status, String detail) {
        return new OpenRouterResult(status, null, detail);
    }
}
