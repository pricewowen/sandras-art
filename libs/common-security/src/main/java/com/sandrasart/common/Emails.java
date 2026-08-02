package com.sandrasart.common;

import java.util.Locale;

/**
 * Shared email normalize + structural checks for write-path DTOs.
 * Keep rules in sync with frontend apps/frontend/src/lib/validation/email.ts (do not merge).
 */
public final class Emails {

    public static final int MAX_LENGTH = 254;
    public static final int LOCAL_MAX_LENGTH = 64;
    public static final int PART_MIN_LENGTH = 2;

    private Emails() {}

    /** Trim and lowercase for storage and uniqueness comparison. */
    public static String normalize(String value) {
        if (value == null) {
            return null;
        }
        return value.trim().toLowerCase(Locale.ROOT);
    }

    /**
     * Structural rules: exactly one @; local >= 2; domain labels >= 2; TLD >= 2 letters;
     * no spaces or ..; local not start/end with .; labels not start/end with -; local <= 64; total <= 254.
     * Null is not valid here; optional fields should skip calling isValid when null.
     */
    public static boolean isValid(String value) {
        if (value == null) {
            return false;
        }
        String email = normalize(value);
        if (email.isEmpty() || email.length() > MAX_LENGTH) {
            return false;
        }
        if (email.indexOf(' ') >= 0 || email.indexOf('\t') >= 0) {
            return false;
        }
        if (email.contains("..")) {
            return false;
        }

        int at = email.indexOf('@');
        if (at < 0 || email.indexOf('@', at + 1) >= 0) {
            return false;
        }

        String local = email.substring(0, at);
        String domain = email.substring(at + 1);
        if (local.length() < PART_MIN_LENGTH || local.length() > LOCAL_MAX_LENGTH) {
            return false;
        }
        if (local.startsWith(".") || local.endsWith(".")) {
            return false;
        }

        String[] labels = domain.split("\\.", -1);
        if (labels.length < 2) {
            return false;
        }
        for (String label : labels) {
            if (label.length() < PART_MIN_LENGTH) {
                return false;
            }
            if (label.startsWith("-") || label.endsWith("-")) {
                return false;
            }
        }

        String tld = labels[labels.length - 1];
        return tld.matches("^[a-z]{2,}$");
    }
}
