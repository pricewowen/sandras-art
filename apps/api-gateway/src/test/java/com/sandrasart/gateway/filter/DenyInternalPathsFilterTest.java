package com.sandrasart.gateway.filter;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;
import reactor.test.StepVerifier;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

// Unit tests for DenyInternalPathsFilter on the gateway (:8082).
// Internal peer paths must never be reachable through the public gateway.
// Service-to-service calls use direct App Service / localhost URLs instead.
class DenyInternalPathsFilterTest {

    private final DenyInternalPathsFilter filter = new DenyInternalPathsFilter();

    // Artwork webhook creates orders via order-service directly, not via gateway.
    @Test
    void deniesOrdersInternalWith404() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/orders/internal").build());

        StepVerifier.create(filter.filter(exchange, e -> Mono.empty()))
                .verifyComplete();

        // 404 (not 403) so the path looks missing to browsers and scanners.
        assertEquals(HttpStatus.NOT_FOUND, exchange.getResponse().getStatusCode());
    }

    // Auth internal account-status and AI/Instagram settings stay off the public edge.
    @Test
    void deniesAuthInternalPrefixWith404() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/auth/internal/account-status").build());

        StepVerifier.create(filter.filter(exchange, e -> Mono.empty()))
                .verifyComplete();

        assertEquals(HttpStatus.NOT_FOUND, exchange.getResponse().getStatusCode());
    }

    // Auth email-change fan-out hits commission-service directly, not via gateway.
    @Test
    void deniesCommissionsInternalWith404() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.post("/api/v1/commissions/internal/reassign-email").build());

        StepVerifier.create(filter.filter(exchange, e -> Mono.empty()))
                .verifyComplete();

        assertEquals(HttpStatus.NOT_FOUND, exchange.getResponse().getStatusCode());
    }

    // Public catalog path continues to the chain (artwork-service via gateway route).
    @Test
    void allowsPublicArtworksPath() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/artworks").build());

        StepVerifier.create(filter.filter(exchange, e -> {
                    e.getResponse().setStatusCode(HttpStatus.OK);
                    return Mono.empty();
                }))
                .verifyComplete();

        assertEquals(HttpStatus.OK, exchange.getResponse().getStatusCode());
    }

    // Public login must pass through. Filter must not set a status before the chain runs.
    @Test
    void allowsPublicAuthLoginPath() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/auth/login").build());

        StepVerifier.create(filter.filter(exchange, e -> {
                    assertNull(e.getResponse().getStatusCode());
                    e.getResponse().setStatusCode(HttpStatus.OK);
                    return Mono.empty();
                }))
                .verifyComplete();

        assertEquals(HttpStatus.OK, exchange.getResponse().getStatusCode());
    }
}
