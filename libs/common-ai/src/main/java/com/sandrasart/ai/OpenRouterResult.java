package com.sandrasart.ai;

// Outcome of an OpenRouter chat completion — never includes the API key.
public record OpenRouterResult(Status status, String content, String detail) {

    public enum Status {
        OK,
        NO_KEY,
        HTTP_ERROR,
        EMPTY_RESPONSE,
        EXCEPTION
    }

    public boolean isOk() {
        return status == Status.OK && content != null && !content.isBlank();
    }

    public static OpenRouterResult ok(String content) {
        return new OpenRouterResult(Status.OK, content, null);
    }

    public static OpenRouterResult fail(Status status, String detail) {
        return new OpenRouterResult(status, null, detail);
    }
}
