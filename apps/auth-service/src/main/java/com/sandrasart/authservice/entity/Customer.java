package com.sandrasart.authservice.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

// JPA entity for registered customer accounts in auth_db.
// Used by register, login, profile, password reset, and email verify hops.
// Password hash is JsonIgnore. enabled and emailVerified gate login and JWT issue.
@Entity
@Table(name = "customer")
public class Customer {

    // Surrogate primary key. Referenced by verification, reset, and email-change token rows.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Customer given name from register or profile update.
    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    // Customer family name from register or profile update.
    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    // Unique login email. Must be verified before a CUSTOMER JWT is issued at login.
    @Column(nullable = false, unique = true, length = 254)
    private String email;

    // BCrypt hash. Never serialized to JSON. Compared on login and password change.
    @JsonIgnore
    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    // Optional contact phone for commission and shop drop-off prefill.
    @Column(length = 20)
    private String phone;

    // Optional address line 1 for drop-off prefill on checkout and commission forms.
    @Column(name = "address_line1", length = 200)
    private String addressLine1;

    // Optional address line 2 for drop-off prefill.
    @Column(name = "address_line2", length = 200)
    private String addressLine2;

    // false blocks login and fails JwtAuthFilter account-status checks even when the password is correct.
    @Column(nullable = false)
    private boolean enabled = true;

    // false until the signup verification link is confirmed. Login then returns 403 until true.
    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = false;

    // Set on insert. Not updated when the row changes.
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // Bumped on profile, password, verify, email change, or disable updates.
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getPhone() { return phone; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public boolean isEnabled() { return enabled; }
    public boolean isEmailVerified() { return emailVerified; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setId(Long id) { this.id = id; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
