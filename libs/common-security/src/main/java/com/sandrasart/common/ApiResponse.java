package com.sandrasart.common;

/**
 * Generic JSON envelope shared by microservice REST responses.
 */
// Controllers wrap payloads in this shape so clients always see success, data, and message.
// Lives in common-security so every service can depend on one shared DTO.
// Frontend soft-fetch helpers expect this envelope shape from gateway-proxied APIs.
public final class ApiResponse<T> {

    // True for happy paths. False for error envelopes.
    private final boolean success;
    // Typed payload on success. Null on error so clients do not guess at partial data.
    private final T data;
    // Optional human-readable note or error text shown in UI or logs.
    private final String message;

    // Private so callers use the ok and error factories below.
    private ApiResponse(boolean success, T data, String message) {
        this.success = success;
        this.data = data;
        this.message = message;
    }

    // Success envelope with payload and no message.
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null);
    }

    // Success envelope with payload and a short message for toasts or confirmations.
    public static <T> ApiResponse<T> ok(T data, String message) {
        return new ApiResponse<>(true, data, message);
    }

    // Failure envelope with a message and no data.
    // Controllers put validation or business error text here, then return HTTP error status separately.
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, null, message);
    }

    // Jackson and callers read the success flag to decide whether data is usable.
    public boolean isSuccess() {
        return success;
    }

    // Returns the typed payload when success is true.
    public T getData() {
        return data;
    }

    // Returns the optional message for UI banners or service logs.
    public String getMessage() {
        return message;
    }
}
