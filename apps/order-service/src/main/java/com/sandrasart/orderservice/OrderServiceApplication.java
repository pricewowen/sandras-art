package com.sandrasart.orderservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

// Entry point for the shop order microservice on port 8084.
// Loads SecurityConfig JWT rules, order REST controllers, and mail beans.
@SpringBootApplication
// Turns on @Async so GmailNotificationAdapter sends mail off the request thread.
@EnableAsync
public class OrderServiceApplication {
    // Boots the Spring context for order-service, then listens for HTTP.
    public static void main(String[] args) {
        SpringApplication.run(OrderServiceApplication.class, args);
    }
}
