package com.sandrasart.artworkservice.util;

import java.util.regex.Pattern;

// Title-cases taxonomy tags (Walnut, Clear Epoxy) and validates charset.
// Keep TAG_PATTERN in sync with PersonNames.NAME_PATTERN and frontend taxonomy.ts.
public final class TaxonomyNames {

    // Upper bound on how many material tags an artwork can carry, enforced by ArtworkService.
    public static final int MAX_MATERIALS = 3;
    public static final int MAX_STYLES = 3;
    // Shortest and longest normalized tag name accepted, checked in isValid below.
    public static final int MIN_NAME_LENGTH = 2;
    public static final int MAX_NAME_LENGTH = 100;

    // Letters plus optional space, hyphen, or apostrophe separators between parts.
    public static final String TAG_PATTERN = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$";

    private static final Pattern TAG_REGEX = Pattern.compile(TAG_PATTERN);

    // Static utility class, never instantiated.
    private TaxonomyNames() {
    }

    // Map curly apostrophes, trim, collapse spaces, Title Case each word.
    public static String normalize(String raw) {
        if (raw == null) return "";
        String cleaned = raw
                .replace('\u2018', '\'')
                .replace('\u2019', '\'')
                .replace('\u02BC', '\'')
                .replace('\u00B4', '\'')
                .replace('`', '\'')
                .trim()
                .replaceAll("\\s+", " ");
        if (cleaned.isEmpty()) return "";
        StringBuilder out = new StringBuilder(cleaned.length());
        boolean capNext = true;
        for (int i = 0; i < cleaned.length(); i++) {
            char c = cleaned.charAt(i);
            if (Character.isWhitespace(c) || c == '-' || c == '\'') {
                out.append(c);
                capNext = true;
            } else if (capNext) {
                out.append(Character.toUpperCase(c));
                capNext = false;
            } else {
                out.append(Character.toLowerCase(c));
            }
        }
        return out.toString();
    }

    // True when normalized name matches length and letter/separator charset.
    public static boolean isValid(String normalized) {
        if (normalized == null || normalized.isEmpty()) return false;
        if (normalized.length() < MIN_NAME_LENGTH || normalized.length() > MAX_NAME_LENGTH) {
            return false;
        }
        return TAG_REGEX.matcher(normalized).matches();
    }

    // Charset message.
    public static String charsetMessage(String label) {
        return label + " can only include letters, spaces, hyphens, and apostrophes.";
    }
}
