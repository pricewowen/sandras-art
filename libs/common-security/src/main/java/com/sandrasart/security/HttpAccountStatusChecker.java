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
public final class HttpAccountStatusChecker implements AccountStatusChecker {

    private static final Pattern ENABLED_PATTERN =
            Pattern.compile("\"enabled\"\\s*:\\s*(true|false)", Pattern.CASE_INSENSITIVE);

    private final String statusUrl;
    private final String internalSecret;
    private final HttpClient httpClient;

    public HttpAccountStatusChecker(String statusUrl, String internalSecret) {
        this.statusUrl = statusUrl == null ? "" : statusUrl.trim();
        this.internalSecret = internalSecret == null ? "" : internalSecret;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();
    }

    @Override
    public boolean isAccountEnabled(String email) {
        if (email == null || email.isBlank() || statusUrl.isBlank() || internalSecret.isBlank()) {
            return false;
        }
        try {
            String url = statusUrl
                    + (statusUrl.contains("?") ? "&" : "?")
                    + "email="
                    + URLEncoder.encode(email.trim(), StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(2))
                    .header("X-Internal-Secret", internalSecret)
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200 || response.body() == null) {
                return false;
            }
            Matcher matcher = ENABLED_PATTERN.matcher(response.body());
            return matcher.find() && "true".equalsIgnoreCase(matcher.group(1));
        } catch (Exception ex) {
            // Fail closed when auth-service is unreachable or misconfigured.
            return false;
        }
    }
}
