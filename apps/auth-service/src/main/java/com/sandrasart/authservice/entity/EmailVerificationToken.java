package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// One-time signup verification link for a new customer account.
// Issued at register or resend, emailed as a link, then consumed by verify-email.
// Success flips customer.emailVerified and can return a CUSTOMER JWT for immediate sign-in.
@Entity
@Table(name = "email_verification_tokens")
public class EmailVerificationToken {

    // Surrogate primary key for the token row.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Customer who must verify before a login JWT is allowed.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    // UUID string sent in the verify-email link. Looked up by findByToken.
    @Column(nullable = false, unique = true, length = 255)
    private String token;

    // Typically one hour after register or resend. Expired tokens are rejected.
    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    // true after verify-email succeeds. Sibling unused tokens for the customer are also cleared.
    @Column(nullable = false)
    private boolean used = false;

    // Audit timestamp for when the verification email was issued.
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
