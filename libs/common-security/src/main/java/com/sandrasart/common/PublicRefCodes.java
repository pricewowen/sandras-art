package com.sandrasart.common;

import java.util.Locale;
import java.util.UUID;
import java.util.function.Predicate;

/**
 * Sandra public reference codes: SO… (orders) and SR… (commission requests).
 */
public final class PublicRefCodes {

    public static final String ORDER_PREFIX = "SO";
    public static final String REQUEST_PREFIX = "SR";
    private static final int BODY_LEN = 11;
    private static final int MAX_ATTEMPTS = 12;

    private PublicRefCodes() {}

    public static String nextOrderCode(Predicate<String> existsCheck) {
        return nextCode(ORDER_PREFIX, existsCheck, "order number");
    }

    public static String nextRequestCode(Predicate<String> existsCheck) {
        return nextCode(REQUEST_PREFIX, existsCheck, "request number");
    }

    public static boolean looksLikeOrderCode(String value) {
        return looksLikeCode(value, ORDER_PREFIX);
    }

    public static boolean looksLikeRequestCode(String value) {
        return looksLikeCode(value, REQUEST_PREFIX);
    }

    public static String normalize(String value) {
        return value == null ? null : value.trim().toUpperCase(Locale.ROOT);
    }

    private static String nextCode(String prefix, Predicate<String> existsCheck, String label) {
        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            String code = prefix + randomBody();
            if (!existsCheck.test(code)) {
                return code;
            }
        }
        throw new IllegalStateException("Could not allocate a unique " + label);
    }

    private static boolean looksLikeCode(String value, String prefix) {
        if (value == null) return false;
        String trimmed = value.trim();
        return trimmed.length() == prefix.length() + BODY_LEN
                && trimmed.regionMatches(true, 0, prefix, 0, prefix.length())
                && isHexBody(trimmed.substring(prefix.length()));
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
