package com.sandrasart.orderservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Admin status update: Pending | Processing | Shipped | Delivered | Cancelled
public class OrderStatusRequest {

    @NotBlank
    @Size(max = 20)
    private String status;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
