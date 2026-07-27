package com.sandrasart.orderservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Body for PATCH /orders/{id}/status. Admin JWT required by SecurityConfig.
// Allowed status strings enforced again in OrderService.ALLOWED_STATUSES.
public class OrderStatusRequest {

    // Pending, Preparing, Ready, Completed, or Cancelled.
    @NotBlank
    @Size(max = 20)
    private String status;

    // Required when claiming an unassigned order on the first status update.
    @Size(max = 100)
    private String adminFirstName;

    // Required with adminFirstName on first claim for customer status email display.
    @Size(max = 100)
    private String adminLastName;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAdminFirstName() { return adminFirstName; }
    public void setAdminFirstName(String adminFirstName) { this.adminFirstName = adminFirstName; }

    public String getAdminLastName() { return adminLastName; }
    public void setAdminLastName(String adminLastName) { this.adminLastName = adminLastName; }
}
