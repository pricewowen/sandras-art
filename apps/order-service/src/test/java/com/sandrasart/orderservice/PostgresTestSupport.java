package com.sandrasart.orderservice;

import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.containers.PostgreSQLContainer;

// Shared Postgres setup for order-service integration tests.
// CI uses Testcontainers. Local dev can reuse docker compose Postgres on port 5433.
final class PostgresTestSupport {

    // Started once per JVM when GITHUB_ACTIONS or USE_TESTCONTAINERS is true.
    private static final PostgreSQLContainer<?> CONTAINER = maybeStartContainer();

    private PostgresTestSupport() {
    }

    // Registers JWT, internal secret, and datasource URLs on the Spring test context.
    static void registerDatasource(DynamicPropertyRegistry registry, String databaseName) {
        registry.add("app.jwt.secret",
                () -> System.getenv().getOrDefault("JWT_SECRET",
                        "ci-test-jwt-secret-must-be-at-least-256-bits-long-for-hmac"));
        // Same value OrderInternalCreateIntegrationTest sends as X-Internal-Secret.
        registry.add("app.internal.shared-secret", () -> "test-internal-secret");
        registry.add("app.email.enabled", () -> "false");
        // Skips live auth hop during tests when account status URL is unset.
        registry.add("app.auth.allow-permissive-account-status", () -> "true");

        if (CONTAINER != null) {
            registry.add("spring.datasource.url", CONTAINER::getJdbcUrl);
            registry.add("spring.datasource.username", CONTAINER::getUsername);
            registry.add("spring.datasource.password", CONTAINER::getPassword);
            return;
        }

        // Local fallback when Testcontainers is off. Expects postgres from docker compose up -d postgres.
        registry.add("spring.datasource.url",
                () -> "jdbc:postgresql://localhost:5433/" + databaseName);
        registry.add("spring.datasource.username",
                () -> System.getenv().getOrDefault("POSTGRES_USER", "sandra_admin"));
        registry.add("spring.datasource.password",
                () -> System.getenv().getOrDefault("POSTGRES_PASSWORD", "localdev123"));
    }

    // Returns null when tests should use the local compose Postgres instead of a container.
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

    // True in GitHub Actions or when USE_TESTCONTAINERS=true is set explicitly.
    private static boolean useTestcontainers() {
        return "true".equalsIgnoreCase(System.getenv("GITHUB_ACTIONS"))
                || "true".equalsIgnoreCase(System.getenv("USE_TESTCONTAINERS"));
    }
}
