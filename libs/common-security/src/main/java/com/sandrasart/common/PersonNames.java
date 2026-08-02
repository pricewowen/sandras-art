package com.sandrasart.common;

// Shared person-name cleanup before Bean Validation and persistence.
// Keep NAME_PATTERN and min length in sync with frontend apps/frontend/src/lib/validation/name.ts (do not merge).
// Auth register and profile forms send names through normalize first, then validators apply the pattern.
public final class PersonNames {

    // Letters plus optional space, hyphen, or apostrophe separators between name parts.
    // \p{L} means any Unicode letter, so accented names still match.
    public static final String NAME_PATTERN = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$";

    /** Minimum length after normalize. Required name DTOs use @Size(min = 2). */
    public static final int MIN_LENGTH = 2;

    /** Maximum length matching VARCHAR(100) / FieldLimits.name. */
    public static final int MAX_LENGTH = 100;

    // Utility class only. No instances.
    private PersonNames() {}

    // Map curly and modifier apostrophes to ASCII, trim, then collapse runs of spaces.
    // Why: pasted names from Word or phones often use fancy quotes that would fail NAME_PATTERN.
    public static String normalize(String value) {
        if (value == null) {
            // Leave null alone so optional fields stay optional.
            return null;
        }
        String cleaned = value
                // Left single quotation mark becomes ASCII apostrophe.
                .replace('\u2018', '\'')
                // Right single quotation mark becomes ASCII apostrophe.
                .replace('\u2019', '\'')
                // Modifier letter apostrophe becomes ASCII apostrophe.
                .replace('\u02BC', '\'')
                // Acute accent used as apostrophe becomes ASCII apostrophe.
                .replace('\u00B4', '\'')
                // Backtick becomes ASCII apostrophe.
                .replace('`', '\'')
                .trim()
                // Collapse multiple spaces into one so "Mary  Jane" becomes "Mary Jane".
                .replaceAll("\\s+", " ");
        // Empty after trim stays empty. Callers decide whether that fails validation.
        return cleaned;
    }
}
