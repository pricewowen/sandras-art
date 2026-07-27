package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// Generic key/value row for non-secret Studio toggles in auth_db.
// Secrets (OpenRouter, Instagram) live in Key Vault. This table holds flags like AI assistance enabled.
@Entity
@Table(name = "app_settings")
public class AppSetting {

    // Surrogate primary key for the settings row.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Unique lookup key, for example ai_assistance_enabled.
    @Column(name = "setting_key", nullable = false, unique = true, length = 100)
    private String settingKey;

    // Stored as text. Null or blank means AppSettingService falls back to the env or property default.
    @Column(name = "setting_value", columnDefinition = "TEXT")
    private String settingValue;

    // Bumped whenever Studio settings save this row.
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getSettingKey() { return settingKey; }
    public String getSettingValue() { return settingValue; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setId(Long id) { this.id = id; }
    public void setSettingKey(String settingKey) { this.settingKey = settingKey; }
    public void setSettingValue(String settingValue) { this.settingValue = settingValue; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
