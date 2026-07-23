package com.sandrasart.security;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Short TTL cache around an AccountStatusChecker to limit auth-service load.
 */
public final class CachingAccountStatusChecker implements AccountStatusChecker {

    private final AccountStatusChecker delegate;
    private final long ttlMs;
    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();

    public CachingAccountStatusChecker(AccountStatusChecker delegate, long ttlMs) {
        this.delegate = delegate;
        this.ttlMs = Math.max(1_000L, ttlMs);
    }

    @Override
    public boolean isAccountEnabled(String email) {
        if (email == null || email.isBlank()) {
            return false;
        }
        String key = email.trim().toLowerCase();
        long now = System.currentTimeMillis();
        CacheEntry cached = cache.get(key);
        if (cached != null && cached.expiresAtMs > now) {
            return cached.enabled;
        }
        boolean enabled = delegate.isAccountEnabled(email);
        cache.put(key, new CacheEntry(enabled, now + ttlMs));
        return enabled;
    }

    private static final class CacheEntry {
        private final boolean enabled;
        private final long expiresAtMs;

        private CacheEntry(boolean enabled, long expiresAtMs) {
            this.enabled = enabled;
            this.expiresAtMs = expiresAtMs;
        }
    }
}
