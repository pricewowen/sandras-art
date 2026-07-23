package com.sandrasart.orderservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Body for PATCH /orders/{id}/status, admin JWT required by SecurityConfig
// Allowed values enforced again in OrderService.ALLOWED_STATUSES
public class OrderStatusRequest {

    // Pending | Processing | Shipped | Delivered | Cancelled
    @NotBlank
    @Size(max = 20)
    private String status;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
