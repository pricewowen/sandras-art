package com.sandrasart.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Entry point for the API gateway on port 8082.
// Single public URL for the React frontend and external callers.
// Routes and CORS are defined in application.properties, not in Java code.
// Browser traffic starts at the frontend on :3000, hits the gateway on :8082, then reaches a backend microservice port.
// JWT is not validated here. Each downstream service runs JwtAuthFilter.
// DenyInternalPathsFilter still runs here to block public access to peer-only paths.
// Spring Cloud Gateway loads the route table and global filters at startup.
@SpringBootApplication
public class ApiGatewayApplication {

    // Boots the Spring context, then starts the reactive Netty listener on server.port.
    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
