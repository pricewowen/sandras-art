package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// One-time forgot-password token row linked to a customer.
// Created on forgot-password, emailed as a link, then consumed by reset-password.
// Admins do not use this flow. Staff password resets go through SUPER_ADMIN desk CRUD.
@Entity
@Table(name = "password_reset_tokens")
public class PasswordResetToken {

    // Surrogate primary key for the token row.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner of this reset link. Password update goes to this customer on success.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    // UUID string sent in the reset email query param. Looked up by findByToken.
    @Column(nullable = false, unique = true, length = 255)
    private String token;

    // Typically one hour after creation. Expired tokens are rejected at reset-password.
    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    // true after a successful reset-password call. Prevents reuse of the same link.
    @Column(nullable = false)
    private boolean used = false;

    // Audit timestamp for when the reset email was issued.
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public Customer getCustomer() { return customer; }
    public String getToken() { return token; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public boolean isUsed() { return used; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public void setToken(String token) { this.token = token; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
    public void setUsed(boolean used) { this.used = used; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
