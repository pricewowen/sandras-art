package com.sandrasart.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

// Shared OpenRouter chat completions client. Never throws. Returns OpenRouterResult instead.
// Key flow: AISettingsClient loads the key from auth-service, then this class sends Bearer to OpenRouter.
// Desk AI endpoints on artwork-service and commission-service call complete after their own JWT checks.
public class OpenRouterClient {

    private static final Logger log = LoggerFactory.getLogger(OpenRouterClient.class);
    // Public OpenRouter chat completions URL. Not an internal Sandra hop.
    private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

    // Supplies the Key Vault backed API key via auth-service internal settings.
    private final AISettingsClient aiSettingsClient;
    // HTTP client shared with AISettingsClient (openRouterRestTemplate bean).
    private final RestTemplate restTemplate;
    // Model id sent in the OpenRouter body, for example openai/gpt-4o-mini.
    private final String model;
    // OpenRouter attribution header. Site that owns the traffic.
    private final String httpReferer;
    // OpenRouter attribution header. App title shown in their dashboard.
    private final String title;

    public OpenRouterClient(
            AISettingsClient aiSettingsClient,
            RestTemplate restTemplate,
            String model,
            String httpReferer,
            String title) {
        this.aiSettingsClient = aiSettingsClient;
        this.restTemplate = restTemplate;
        // Blank model property falls back to a small default chat model.
        this.model = model == null || model.isBlank() ? "openai/gpt-4o-mini" : model;
        this.httpReferer = httpReferer == null || httpReferer.isBlank()
                ? "https://sandraarmstrong.com"
                : httpReferer;
        this.title = title == null || title.isBlank()
                ? "Sandra Armstrong Admin Assistance"
                : title;
    }

    // Runs one chat completion. systemPrompt sets behavior. userPrompt is the desk request text.
    // Result content becomes JSON the calling service parses into category, description, or summary fields.
    public OpenRouterResult complete(String systemPrompt, String userPrompt) {
        // Ask AISettingsClient first. Missing key means Key Vault or auth-service is not ready.
        String apiKey = aiSettingsClient.getApiKey();
        if (apiKey == null) {
            log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.NO_KEY, "No API key in Key Vault");
            return OpenRouterResult.fail(OpenRouterResult.Status.NO_KEY, "No API key configured in Key Vault");
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            // OpenRouter expects the Key Vault key as Bearer, not the Sandra JWT.
            headers.setBearerAuth(apiKey);
            headers.set("HTTP-Referer", httpReferer);
            headers.set("X-Title", title);

            // Force JSON object responses so desk parsers can map fields reliably.
            Map<String, Object> body = Map.of(
                    "model", model,
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)
                    ),
                    "response_format", Map.of("type", "json_object")
            );

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    OPENROUTER_URL, new HttpEntity<>(body, headers), Map.class);

            // Non-2xx without an exception still counts as HTTP_ERROR for the caller.
            if (!response.getStatusCode().is2xxSuccessful()) {
                String detail = "HTTP " + response.getStatusCode().value();
                log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.HTTP_ERROR, detail);
                return OpenRouterResult.fail(OpenRouterResult.Status.HTTP_ERROR, detail);
            }

            Map<String, Object> responseBody = response.getBody();
            if (responseBody == null) {
                log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.EMPTY_RESPONSE, "Null body");
                return OpenRouterResult.fail(OpenRouterResult.Status.EMPTY_RESPONSE, "Null response body");
            }

            // OpenRouter wraps the assistant message under choices[0].message.content.
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
            if (choices == null || choices.isEmpty()) {
                log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.EMPTY_RESPONSE, "No choices");
                return OpenRouterResult.fail(OpenRouterResult.Status.EMPTY_RESPONSE, "No choices in response");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            if (message == null) {
                log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.EMPTY_RESPONSE, "No message");
                return OpenRouterResult.fail(OpenRouterResult.Status.EMPTY_RESPONSE, "No message in choice");
            }

            String content = (String) message.get("content");
            if (content == null || content.isBlank()) {
                log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.EMPTY_RESPONSE, "Blank content");
                return OpenRouterResult.fail(OpenRouterResult.Status.EMPTY_RESPONSE, "Blank content");
            }
            // Success. content is the model JSON string for the calling service to parse.
            return OpenRouterResult.ok(content);
        } catch (RestClientResponseException e) {
            // Spring already decoded a non-success status into this exception type.
            String detail = "HTTP " + e.getStatusCode().value();
            log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.HTTP_ERROR, detail);
            return OpenRouterResult.fail(OpenRouterResult.Status.HTTP_ERROR, detail);
        } catch (Exception e) {
            // Network, timeout, or unexpected parse issues become EXCEPTION without throwing upward.
            String detail = e.getClass().getSimpleName() + ": " + e.getMessage();
            log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.EXCEPTION, detail);
            return OpenRouterResult.fail(OpenRouterResult.Status.EXCEPTION, detail);
        }
    }
}
