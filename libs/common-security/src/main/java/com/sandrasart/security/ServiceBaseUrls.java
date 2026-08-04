package com.sandrasart.security;

/**
 * Normalizes microservice base (or absolute) URLs from env/config.
 * Accepts values with or without an http(s) scheme.
 */
public final class ServiceBaseUrls {

    private ServiceBaseUrls() {}

    /**
     * @param url        raw config value; blank/null uses {@code defaultUrl}
     * @param defaultUrl fallback when url is null/blank (caller-owned default)
     */
    public static String normalize(String url, String defaultUrl) {
        if (url == null || url.isBlank()) {
            return defaultUrl;
        }
        String trimmed = url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        if (trimmed.isEmpty()) {
            return defaultUrl;
        }
        String lower = trimmed.toLowerCase();
        if (lower.startsWith("http://") || lower.startsWith("https://")) {
            return trimmed;
        }
        if (isLocalHost(trimmed)) {
            return "http://" + trimmed;
        }
        return "https://" + trimmed;
    }

    private static boolean isLocalHost(String urlWithoutScheme) {
        String hostPart = urlWithoutScheme;
        int slash = hostPart.indexOf('/');
        if (slash >= 0) {
            hostPart = hostPart.substring(0, slash);
        }
        int colon = hostPart.indexOf(':');
        if (colon >= 0) {
            hostPart = hostPart.substring(0, colon);
        }
        return "localhost".equalsIgnoreCase(hostPart) || "127.0.0.1".equals(hostPart);
    }
}
