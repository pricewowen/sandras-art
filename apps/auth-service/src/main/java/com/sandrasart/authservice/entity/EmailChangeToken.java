package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// Pending email change confirmed via link to the new address.
// Exactly one of customer or admin is set. Confirm then updates that account email.
// Success may return a fresh JWT whose subject is the new email.
@Entity
@Table(name = "email_change_tokens")
public class EmailChangeToken {

    // Surrogate primary key for the token row.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Set when a customer requests an email change. Admin is null in that case.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    // Set when an admin requests an email change. Customer is null in that case.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_id")
    private Admin admin;

    // UUID string sent to the new inbox for confirm-email-change. Looked up by findByToken.
    @Column(nullable = false, unique = true, length = 255)
    private String token;

    // Proposed email stored until confirm succeeds. Old email stays active until then.
    @Column(name = "new_email", nullable = false, length = 254)
    private String newEmail;

    // Typically one hour after request. Expired tokens leave the account email unchanged.
    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    // true after confirm-email-change succeeds. Prevents reuse of the same confirm link.
    @Column(nullable = false)
    private boolean used = false;

    // Audit timestamp for when the change email was issued.
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public Customer getCustomer() { return customer; }
    public Admin getAdmin() { return admin; }
    public String getToken() { return token; }
    public String getNewEmail() { return newEmail; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public boolean isUsed() { return used; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public void setAdmin(Admin admin) { this.admin = admin; }
    public void setToken(String token) { this.token = token; }
    public void setNewEmail(String newEmail) { this.newEmail = newEmail; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
    public void setUsed(boolean used) { this.used = used; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
