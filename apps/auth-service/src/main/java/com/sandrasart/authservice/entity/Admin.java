package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// JPA entity for admin and super admin staff in auth_db.
// Login checks this table first. Role becomes the JWT role claim (ADMIN or SUPER_ADMIN).
// Desk CRUD under SUPER_ADMIN manages ADMIN rows only. SUPER_ADMIN is never created from the form.
@Entity
@Table(name = "admin")
public class Admin {

    // Surrogate primary key. Referenced by email-change token rows for staff.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Given name. Same profile model shape as customer for shared /auth/me updates.
    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    // Family name. Same profile model shape as customer.
    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    // Unique login email. Normalized lowercase in the service layer before save and lookup.
    @Column(name = "admin_email", nullable = false, unique = true, length = 254)
    private String email;

    // BCrypt hash. Never returned in JSON responses. Compared on login and password change.
    @Column(name = "admin_password_hash", nullable = false, length = 255)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private String passwordHash;

    // Required contact phone for staff profile. Admins cannot clear this via PATCH /auth/me.
    @Column(name = "admin_phone", nullable = false, length = 20)
    private String phone;

    // ADMIN or SUPER_ADMIN. Copied into the JWT role claim at login for gateway and admin routes.
    // Desk create always stores ADMIN. SUPER_ADMIN accounts are provisioned outside this form.
    @Column(nullable = false, length = 20)
    private String role = "ADMIN";

    // false means soft-deleted or disabled. Login blocked and JwtAuthFilter rejects the account.
    @Column(nullable = false)
    private boolean enabled = true;

    // Set on insert. Not updated on later row changes.
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // Bumped on profile, password, email change, or disable updates.
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }
    public boolean isEnabled() { return enabled; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setId(Long id) { this.id = id; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRole(String role) { this.role = role; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
