package com.sandrasart.artworkservice.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

// Swagger and OpenAPI metadata for the artwork-service REST surface.
// Paths come from application.properties: /swagger-ui.html and /api-docs when enabled.
@Configuration
public class OpenApiConfig {

    // Builds the OpenAPI bean. Title, version, contact, and local server URL.
    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
            // Human-readable API identity shown in Swagger UI.
            .info(new Info()
                .title("Sandra Armstrong API")
                .description("REST API for Sandra Armstrong's wood mosaic art portfolio and commission website.")
                .version("1.0.0")
                .contact(new Contact()
                    .name("JASON Capstone Team")
                    .email("admin@sandrasart.ca")))
            // Matches server.port plus server.servlet.context-path on this service.
            .servers(List.of(
                new Server()
                    .url("http://localhost:8080/api/v1")
                    .description("Local development")
            ));
    }
}
