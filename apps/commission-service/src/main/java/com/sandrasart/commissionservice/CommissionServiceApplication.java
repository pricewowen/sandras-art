package com.sandrasart.commissionservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Entry point for the commission microservice.
// Boots Spring context, then starts the embedded web server.
@SpringBootApplication
public class CommissionServiceApplication {
    // Starts embedded web server and wires beans from this package and shared libs.
    public static void main(String[] args) {
        SpringApplication.run(CommissionServiceApplication.class, args);
    }
}
