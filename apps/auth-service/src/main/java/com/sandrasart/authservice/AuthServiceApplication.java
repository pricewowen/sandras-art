package com.sandrasart.authservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

// Spring Boot entry point for the auth-service microservice on port 8083.
// Owns login, register, JWT issue, email verify, password reset, admin CRUD, and Studio secrets.
// @EnableAsync turns on EmailNotificationService background sends via AsyncConfig.
@SpringBootApplication
@EnableAsync
public class AuthServiceApplication {

    // Starts embedded Tomcat, then loads SecurityConfig, controllers, and mail beans.
    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }
}
