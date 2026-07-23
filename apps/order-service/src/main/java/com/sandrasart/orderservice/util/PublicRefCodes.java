package com.sandrasart.orderservice.util;

import java.util.Locale;
import java.util.UUID;
import java.util.function.Predicate;

// Fiverr-style public order numbers: FO + 11 uppercase hex (e.g. FO214D1A50A44).
public final class PublicRefCodes {

    public static final String ORDER_PREFIX = "FO";
    private static final int BODY_LEN = 11;
    private static final int MAX_ATTEMPTS = 12;

    private PublicRefCodes() {}

    // Allocate a code that is not already taken. existsCheck should be case-insensitive.
    public static String nextOrderCode(Predicate<String> existsCheck) {
        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            String code = ORDER_PREFIX + randomBody();
            if (!existsCheck.test(code)) {
                return code;
            }
        }
        throw new IllegalStateException("Could not allocate a unique order number");
    }

    public static boolean looksLikeOrderCode(String value) {
        if (value == null) return false;
        String trimmed = value.trim();
        return trimmed.length() == ORDER_PREFIX.length() + BODY_LEN
                && trimmed.regionMatches(true, 0, ORDER_PREFIX, 0, ORDER_PREFIX.length())
                && isHexBody(trimmed.substring(ORDER_PREFIX.length()));
    }

    public static String normalize(String value) {
        return value == null ? null : value.trim().toUpperCase(Locale.ROOT);
    }

    private static String randomBody() {
        return UUID.randomUUID().toString().replace("-", "")
                .substring(0, BODY_LEN)
                .toUpperCase(Locale.ROOT);
    }

    private static boolean isHexBody(String body) {
        for (int i = 0; i < body.length(); i++) {
            char c = body.charAt(i);
            boolean hex = (c >= '0' && c <= '9')
                    || (c >= 'A' && c <= 'F')
                    || (c >= 'a' && c <= 'f');
            if (!hex) return false;
        }
        return true;
    }
}
