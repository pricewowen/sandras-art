package com.sandrasart.artworkservice.dto;

// Generic API response wrapper carrying a success flag, typed data, and an optional message
public class ApiResponse<T> {

    private boolean success;
    private T data;
    private String message;

    // Constructs an API response with the given success state, data payload, and message
    private ApiResponse(boolean success, T data, String message) {
        this.success = success;
        this.data = data;
        this.message = message;
    }

    // Creates a successful response with data and no message
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null);
    }

    // Creates a successful response with data and a descriptive message
    public static <T> ApiResponse<T> ok(T data, String message) {
        return new ApiResponse<>(true, data, message);
    }

    // Creates an error response with a message and no data
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, null, message);
    }

    // Returns whether the response represents a success
    public boolean isSuccess() { return success; }
    // Returns the data payload
    public T getData() { return data; }
    // Returns the response message
    public String getMessage() { return message; }
}
