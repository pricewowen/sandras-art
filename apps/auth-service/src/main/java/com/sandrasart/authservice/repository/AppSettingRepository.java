package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.AppSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Spring Data JPA access to the app_settings table in auth_db.
// Used by AppSettingService for non-secret toggles such as ai_assistance_enabled.
public interface AppSettingRepository extends JpaRepository<AppSetting, Long> {

    // Lookup by setting_key. Missing row means fall back to the property or env default.
    Optional<AppSetting> findBySettingKey(String settingKey);
}
