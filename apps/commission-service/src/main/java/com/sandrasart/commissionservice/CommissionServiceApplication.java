package com.sandrasart.commissionservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

// Entry point for the commission microservice on port 8081.
// Boots Spring context, then starts the embedded web server.
@SpringBootApplication
// Turns on @Async so GmailNotificationAdapter email hops leave the HTTP thread.
@EnableAsync
public class CommissionServiceApplication {
    // Starts embedded web server and wires beans from this package and shared libs.
    public static void main(String[] args) {
        SpringApplication.run(CommissionServiceApplication.class, args);
    }
}
