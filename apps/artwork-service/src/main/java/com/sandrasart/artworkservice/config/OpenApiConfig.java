package com.sandrasart.artworkservice.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
// Configures OpenAPI/Swagger documentation with API metadata and server info
public class OpenApiConfig {
    @Bean
    // Builds the OpenAPI bean describing the API title, version, contact, and server URLs
    public OpenAPI openAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Sandra Armstrong API")
                .description("REST API for Sandra Armstrong's wood mosaic art portfolio and commission website.")
                .version("1.0.0")
                .contact(new Contact()
                    .name("JASON Capstone Team")
                    .email("admin@sandrasart.ca")))
            .servers(List.of(
                new Server()
                    .url("http://localhost:8080/api/v1")
                    .description("Local development")
            ));
    }
}
