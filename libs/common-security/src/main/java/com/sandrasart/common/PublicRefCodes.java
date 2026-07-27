package com.sandrasart.common;

import java.util.Locale;
import java.util.UUID;
import java.util.function.Predicate;

/**
 * Sandra public reference codes: SO… (orders) and SR… (commission requests).
 */
// Shared helpers so order and commission services mint the same public code shapes.
// Clients show these codes. They are not database primary keys.
// Order-service uses SO codes. Commission-service uses SR codes.
public final class PublicRefCodes {

    // Orders use SO plus an 11-character hex body.
    public static final String ORDER_PREFIX = "SO";
    // Commission requests use SR plus an 11-character hex body.
    public static final String REQUEST_PREFIX = "SR";
    // Fixed length of the random hex segment after the prefix.
    private static final int BODY_LEN = 11;
    // How many random tries before giving up on uniqueness.
    private static final int MAX_ATTEMPTS = 12;

    // Utility class only. No instances.
    private PublicRefCodes() {}

    // Allocates a new SO code that the caller has not seen yet.
    // existsCheck usually queries the order store for collisions.
    // Returned code goes onto the order row and into customer emails.
    public static String nextOrderCode(Predicate<String> existsCheck) {
        return nextCode(ORDER_PREFIX, existsCheck, "order number");
    }

    // Allocates a new SR code that the caller has not seen yet.
    // existsCheck usually queries the commission request store for collisions.
    // Returned code goes onto the request row and into desk views.
    public static String nextRequestCode(Predicate<String> existsCheck) {
        return nextCode(REQUEST_PREFIX, existsCheck, "request number");
    }

    // True when the string looks like an SO public order code.
    // Shape check only. Does not prove the order exists.
    public static boolean looksLikeOrderCode(String value) {
        return looksLikeCode(value, ORDER_PREFIX);
    }

    // True when the string looks like an SR public request code.
    // Shape check only. Does not prove the request exists.
    public static boolean looksLikeRequestCode(String value) {
        return looksLikeCode(value, REQUEST_PREFIX);
    }

    // Trims and uppercases so lookups ignore case and spacing.
    // Call this before comparing a user-typed code to a stored code.
    public static String normalize(String value) {
        return value == null ? null : value.trim().toUpperCase(Locale.ROOT);
    }

    // Tries random codes until existsCheck says the code is free.
    private static String nextCode(String prefix, Predicate<String> existsCheck, String label) {
        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            // Build prefix plus random hex body.
            String code = prefix + randomBody();
            // Keep the first code the store does not already hold.
            if (!existsCheck.test(code)) {
                return code;
            }
        }
        // Extremely unlikely collision streak. Fail loudly so ops notice.
        throw new IllegalStateException("Could not allocate a unique " + label);
    }

    // Shape check only. Does not prove the code exists in a database.
    private static boolean looksLikeCode(String value, String prefix) {
        if (value == null) return false;
        String trimmed = value.trim();
        // Exact length, matching prefix, and hex body.
        return trimmed.length() == prefix.length() + BODY_LEN
                && trimmed.regionMatches(true, 0, prefix, 0, prefix.length())
                && isHexBody(trimmed.substring(prefix.length()));
    }

    // Takes the first BODY_LEN hex chars from a UUID and uppercases them.
    // UUID dashes are stripped so the body is contiguous hex only.
    private static String randomBody() {
        return UUID.randomUUID().toString().replace("-", "")
                .substring(0, BODY_LEN)
                .toUpperCase(Locale.ROOT);
    }

    // Accepts 0-9 and A-F in either case for the random body.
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
