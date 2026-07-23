package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// One-time forgot-password token row linked to a customer
@Entity
@Table(name = "password_reset_tokens")
public class PasswordResetToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner of this reset link
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    // UUID string sent in reset email query param
    @Column(nullable = false, unique = true, length = 255)
    private String token;

    // Typically one hour after creation
    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    // true after successful reset-password call
    @Column(nullable = false)
    private boolean used = false;

    // Audit timestamp for token creation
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
