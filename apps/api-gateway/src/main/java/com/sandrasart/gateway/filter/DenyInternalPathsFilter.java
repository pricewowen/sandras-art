package com.sandrasart.gateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

// Blocks public gateway access to service-to-service internal paths.
// Artwork and peer services call those hosts directly, for example auth on :8083 or order on :8084.
// Examples blocked here: account-status, ai-settings, and order internal peer endpoints.
// Registered as a bean so Spring Cloud Gateway runs it on every request before routing.
@Component
public class DenyInternalPathsFilter implements GlobalFilter, Ordered {

    // Inspects the raw request path, then either rejects internal URLs or continues the filter chain.
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        // Raw path keeps the original URI without decoding tricks.
        String path = exchange.getRequest().getURI().getRawPath();
        // Missing path is unexpected. Continue so other filters can handle it.
        if (path == null) {
            return chain.filter(exchange);
        }
        // Exact match for order-service internal peer endpoint.
        // Prefix match for auth-service internal peer endpoints under /api/v1/auth/internal/.
        // Those auth paths include account-status and ai-settings used by other microservices.
        if ("/api/v1/orders/internal".equals(path)
                || path.startsWith("/api/v1/auth/internal/")) {
            // 404 hides that the internal route exists behind the public gateway.
            exchange.getResponse().setStatusCode(HttpStatus.NOT_FOUND);
            // Ends the response without forwarding to any downstream service.
            return exchange.getResponse().setComplete();
        }
        // Non-internal path. Continue to route matching and proxy.
        // Downstream JwtAuthFilter still validates Bearer tokens. Gateway does not.
        return chain.filter(exchange);
    }

    // Negative order runs this filter early, before most other gateway filters.
    @Override
    public int getOrder() {
        return -100;
    }
}
