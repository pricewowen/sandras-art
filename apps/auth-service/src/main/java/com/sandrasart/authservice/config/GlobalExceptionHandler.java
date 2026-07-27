package com.sandrasart.authservice.config;

import com.sandrasart.common.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.stream.Collectors;

// Maps validation and service errors to ApiResponse JSON for all auth-service controllers.
// Keeps error shape aligned with success responses (success, data, message).
// @Valid DTO failures become 400. ResponseStatusException keeps its status (404, 409, and so on).
@RestControllerAdvice
public class GlobalExceptionHandler {

    // @Valid failures on LoginRequest, RegisterRequest, and other DTOs become 400.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationErrors(MethodArgumentNotValidException ex) {
        // Join field errors into one message string for the client.
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining("; "));

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(message.isEmpty() ? "Validation failed" : message));
    }

    // AdminService and CustomerService throw these for 404 and 409 cases.
    // Status code from the exception goes straight onto the HTTP response.
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiResponse<Void>> handleResponseStatus(ResponseStatusException ex) {
        String reason = ex.getReason();
        return ResponseEntity.status(ex.getStatusCode())
                .body(ApiResponse.error(reason != null ? reason : "Request failed"));
    }

    // Last resort handler. Hides stack traces from API clients.
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Something went wrong. Please try again."));
    }
}
