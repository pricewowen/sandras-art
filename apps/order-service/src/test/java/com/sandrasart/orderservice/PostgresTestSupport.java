package com.sandrasart.orderservice;

import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.containers.PostgreSQLContainer;

/**
 * CI uses Testcontainers; local dev can use docker compose Postgres on :5433.
 */
final class PostgresTestSupport {

    private static final PostgreSQLContainer<?> CONTAINER = maybeStartContainer();

    private PostgresTestSupport() {
    }

    static void registerDatasource(DynamicPropertyRegistry registry, String databaseName) {
        registry.add("app.jwt.secret",
                () -> System.getenv().getOrDefault("JWT_SECRET",
                        "ci-test-jwt-secret-must-be-at-least-256-bits-long-for-hmac"));
        registry.add("app.internal.shared-secret", () -> "test-internal-secret");
        registry.add("app.email.enabled", () -> "false");
        registry.add("app.auth.allow-permissive-account-status", () -> "true");

        if (CONTAINER != null) {
            registry.add("spring.datasource.url", CONTAINER::getJdbcUrl);
            registry.add("spring.datasource.username", CONTAINER::getUsername);
            registry.add("spring.datasource.password", CONTAINER::getPassword);
            return;
        }

        registry.add("spring.datasource.url",
                () -> "jdbc:postgresql://localhost:5433/" + databaseName);
        registry.add("spring.datasource.username",
                () -> System.getenv().getOrDefault("POSTGRES_USER", "sandra_admin"));
        registry.add("spring.datasource.password",
                () -> System.getenv().getOrDefault("POSTGRES_PASSWORD", "localdev123"));
    }

    private static PostgreSQLContainer<?> maybeStartContainer() {
        if (!useTestcontainers()) {
            return null;
        }
        PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
                .withDatabaseName("order_db")
                .withUsername("test")
                .withPassword("test");
        postgres.start();
        return postgres;
    }

    private static boolean useTestcontainers() {
        return "true".equalsIgnoreCase(System.getenv("GITHUB_ACTIONS"))
                || "true".equalsIgnoreCase(System.getenv("USE_TESTCONTAINERS"));
    }
}
