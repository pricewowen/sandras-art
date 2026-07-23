package com.sandrasart.authservice.dto;

// Standard JSON envelope for every auth-service API response
public class ApiResponse<T> {

    // true on success, false on error
    private boolean success;
    // Payload object or null on errors
    private T data;
    // Human-readable status or error text
    private String message;

    // Success response with data only
    public static <T> ApiResponse<T> ok(T data) {
        ApiResponse<T> r = new ApiResponse<>();
        r.success = true;
        r.data = data;
        return r;
    }

    // Success response with data and message
    public static <T> ApiResponse<T> ok(T data, String message) {
        ApiResponse<T> r = ok(data);
        r.message = message;
        return r;
    }

    // Error response with message and no data
    public static <T> ApiResponse<T> error(String message) {
        ApiResponse<T> r = new ApiResponse<>();
        r.success = false;
        r.message = message;
        return r;
    }

    public boolean isSuccess() { return success; }
    public T getData() { return data; }
    public String getMessage() { return message; }
}
