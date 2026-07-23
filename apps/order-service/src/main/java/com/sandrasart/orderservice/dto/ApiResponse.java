package com.sandrasart.orderservice.dto;

// Generic JSON envelope for all order-service REST responses
public class ApiResponse<T> {

    private boolean success;
    private T data;
    private String message;

    private ApiResponse(boolean success, T data, String message) {
        this.success = success;
        this.data = data;
        this.message = message;
    }

    // Success with payload only, used by admin list and detail endpoints
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null);
    }

    // Success with payload and user-facing message, used by create and status patch
    public static <T> ApiResponse<T> ok(T data, String message) {
        return new ApiResponse<>(true, data, message);
    }

    // Failure envelope for 401 on internal secret mismatch or missing JWT identity
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, null, message);
    }

    public boolean isSuccess() { return success; }
    public T getData() { return data; }
    public String getMessage() { return message; }
}
