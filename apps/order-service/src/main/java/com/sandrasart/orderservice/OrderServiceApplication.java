package com.sandrasart.orderservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Entry point for the shop order microservice
// Loads SecurityConfig JWT rules and order REST controllers
@SpringBootApplication
public class OrderServiceApplication {
    // Boots the Spring context for order-service
    public static void main(String[] args) {
        SpringApplication.run(OrderServiceApplication.class, args);
    }
}
