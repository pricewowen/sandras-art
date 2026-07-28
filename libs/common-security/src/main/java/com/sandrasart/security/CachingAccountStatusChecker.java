package com.sandrasart.security;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Short TTL cache around an AccountStatusChecker to limit auth-service load.
 */
// Decorator used by JwtAuthFilter on busy services.
// Why: every API call would otherwise hit auth-service for enabled status.
// Filter asks this cache first, then goes to the delegate on miss or expiry.
// Typical delegate is HttpAccountStatusChecker calling auth-service on :8083.
public final class CachingAccountStatusChecker implements AccountStatusChecker {

    // Real checker, usually HttpAccountStatusChecker.
    private final AccountStatusChecker delegate;
    // How long a cached enabled answer stays valid.
    private final long ttlMs;
    // Thread-safe map keyed by lowercased email.
    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();

    // Wraps a delegate and clamps TTL so it never goes below one second.
    public CachingAccountStatusChecker(AccountStatusChecker delegate, long ttlMs) {
        this.delegate = delegate;
        this.ttlMs = Math.max(1_000L, ttlMs);
    }

    @Override
    // Returns a fresh or cached enabled flag for the JWT subject email.
    public boolean isAccountEnabled(String email) {
        // Blank subjects cannot be enabled accounts.
        if (email == null || email.isBlank()) {
            return false;
        }
        // Normalize so mixed-case emails share one cache row.
        String key = email.trim().toLowerCase();
        long now = System.currentTimeMillis();
        CacheEntry cached = cache.get(key);
        // Hit within TTL skips the remote hop to auth-service.
        if (cached != null && cached.expiresAtMs > now) {
            return cached.enabled;
        }
        // Miss or stale entry goes to the live checker.
        boolean enabled = delegate.isAccountEnabled(email);
        // Store the answer until ttlMs from now.
        // A freshly disabled account may still pass until this entry expires.
        cache.put(key, new CacheEntry(enabled, now + ttlMs));
        return enabled;
    }

    // One cached answer for a single email key.
    private static final class CacheEntry {
        // Last known enabled flag from the delegate.
        private final boolean enabled;
        // Absolute time when this entry becomes stale.
        private final long expiresAtMs;

        private CacheEntry(boolean enabled, long expiresAtMs) {
            this.enabled = enabled;
            this.expiresAtMs = expiresAtMs;
        }
    }
}
