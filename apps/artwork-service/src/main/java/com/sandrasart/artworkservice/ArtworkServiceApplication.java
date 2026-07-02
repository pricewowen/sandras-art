package com.sandrasart.artworkservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
// Entry point for the artwork microservice application
public class ArtworkServiceApplication {
    // Launches the Spring Boot application
    public static void main(String[] args) {
        SpringApplication.run(ArtworkServiceApplication.class, args);
    }
}
