package com.sandrasart.artworkservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Spring Boot entry point for the artwork microservice.
// Scans this package and below for controllers, services, storage, and payment beans.
@SpringBootApplication
public class ArtworkServiceApplication {

    // Starts the embedded server, then loads SecurityConfig, OpenApiConfig, and storage beans.
    public static void main(String[] args) {
        SpringApplication.run(ArtworkServiceApplication.class, args);
    }
}
