package com.sandrasart.commissionservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Entry point for the commission microservice
@SpringBootApplication
public class CommissionServiceApplication {
    // Starts embedded web server and wires beans
    public static void main(String[] args) {
        SpringApplication.run(CommissionServiceApplication.class, args);
    }
}
