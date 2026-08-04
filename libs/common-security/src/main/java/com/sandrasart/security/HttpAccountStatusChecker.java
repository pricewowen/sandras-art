package com.sandrasart.security;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Calls auth-service GET /auth/internal/account-status with X-Internal-Secret.
 */
// Live hop from other microservices into auth-service after JWT validation.
// Why: disabling a user in auth_db should reject outstanding tokens before expiry.
// JwtAuthFilter subject email goes to this HTTP call, then enabled JSON comes back.
// Call path is peer-to-peer, not through the public gateway on :8082.
// DenyInternalPathsFilter blocks the same /api/v1/auth/internal/ paths from browsers.
public final class HttpAccountStatusChecker implements AccountStatusChecker {

    // Lightweight parse of the enabled field without a full JSON library.
    private static final Pattern ENABLED_PATTERN =
            Pattern.compile("\"enabled\"\\s*:\\s*(true|false)", Pattern.CASE_INSENSITIVE);

    // Base URL for the internal account-status endpoint on auth-service.
    private final String statusUrl;
    // Shared secret header auth-service expects for internal calls.
    private final String internalSecret;
    // Short-timeout client so a slow auth-service does not hang every request.
    private final HttpClient httpClient;

    // Normalizes URL scheme/host and trims secret. Empty values fail closed in isAccountEnabled.
    public HttpAccountStatusChecker(String statusUrl, String internalSecret) {
        this.statusUrl = ServiceBaseUrls.normalize(statusUrl, "");
        this.internalSecret = internalSecret == null ? "" : internalSecret;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();
    }

    @Override
    // Asks auth-service whether this email account is still enabled.
    public boolean isAccountEnabled(String email) {
        // Missing email, URL, or secret cannot prove the account is enabled.
        if (email == null || email.isBlank() || statusUrl.isBlank() || internalSecret.isBlank()) {
            return false;
        }
        try {
            // Append email as a query param, preserving any existing query string.
            String url = statusUrl
                    + (statusUrl.contains("?") ? "&" : "?")
                    + "email="
                    + URLEncoder.encode(email.trim(), StandardCharsets.UTF_8);
            // Internal GET with the shared secret header.
            // Auth-service rejects calls that lack a matching X-Internal-Secret.
            HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(2))
                    .header("X-Internal-Secret", internalSecret)
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            // Non-200 or empty body means treat as disabled.
            if (response.statusCode() != 200 || response.body() == null) {
                return false;
            }
            // Pull enabled true/false from the JSON body text.
            Matcher matcher = ENABLED_PATTERN.matcher(response.body());
            return matcher.find() && "true".equalsIgnoreCase(matcher.group(1));
        } catch (Exception ex) {
            // Fail closed when auth-service is unreachable or misconfigured.
            return false;
        }
    }
}
