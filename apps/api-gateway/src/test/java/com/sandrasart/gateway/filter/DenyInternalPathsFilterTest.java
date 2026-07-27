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

class DenyInternalPathsFilterTest {

    private final DenyInternalPathsFilter filter = new DenyInternalPathsFilter();

    @Test
    void deniesOrdersInternalWith404() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/orders/internal").build());

        StepVerifier.create(filter.filter(exchange, e -> Mono.empty()))
                .verifyComplete();

        assertEquals(HttpStatus.NOT_FOUND, exchange.getResponse().getStatusCode());
    }

    @Test
    void deniesAuthInternalPrefixWith404() {
        ServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/v1/auth/internal/account-status").build());

        StepVerifier.create(filter.filter(exchange, e -> Mono.empty()))
                .verifyComplete();

        assertEquals(HttpStatus.NOT_FOUND, exchange.getResponse().getStatusCode());
    }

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
