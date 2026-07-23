package com.sandrasart.authservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Spring Boot entry point for auth-service microservice
@SpringBootApplication
public class AuthServiceApplication {

    // Starts embedded Tomcat and loads SecurityConfig beans
    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }
}
