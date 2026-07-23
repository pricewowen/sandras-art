package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// JPA entity for admin and super admin staff in auth_db
@Entity
@Table(name = "admin")
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Given name, same profile model as customer
    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    // Family name, same profile model as customer
    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    // Unique login email, normalized lowercase in service layer
    @Column(name = "admin_email", nullable = false, unique = true, length = 254)
    private String email;

    // BCrypt hash, never returned in JSON responses
    @Column(name = "admin_password_hash", nullable = false, length = 255)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private String passwordHash;

    // Required contact phone for staff profile
    @Column(name = "admin_phone", nullable = false, length = 20)
    private String phone;

    // ADMIN or SUPER_ADMIN, used in JWT role claim
    @Column(nullable = false, length = 20)
    private String role = "ADMIN";

    // false means soft-deleted or disabled, login blocked
    @Column(nullable = false)
    private boolean enabled = true;

    // Set on insert, not updated on row changes
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // Bumped on profile, password, or disable updates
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
