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

// Shared OpenRouter chat completions client. Never throws — returns OpenRouterResult.
public class OpenRouterClient {

    private static final Logger log = LoggerFactory.getLogger(OpenRouterClient.class);
    private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

    private final AISettingsClient aiSettingsClient;
    private final RestTemplate restTemplate;
    private final String model;
    private final String httpReferer;
    private final String title;

    public OpenRouterClient(
            AISettingsClient aiSettingsClient,
            RestTemplate restTemplate,
            String model,
            String httpReferer,
            String title) {
        this.aiSettingsClient = aiSettingsClient;
        this.restTemplate = restTemplate;
        this.model = model == null || model.isBlank() ? "openai/gpt-4o-mini" : model;
        this.httpReferer = httpReferer == null || httpReferer.isBlank()
                ? "https://sandraarmstrong.com"
                : httpReferer;
        this.title = title == null || title.isBlank()
                ? "Sandra Armstrong Admin Assistance"
                : title;
    }

    public OpenRouterResult complete(String systemPrompt, String userPrompt) {
        String apiKey = aiSettingsClient.getApiKey();
        if (apiKey == null) {
            log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.NO_KEY, "No API key in Key Vault");
            return OpenRouterResult.fail(OpenRouterResult.Status.NO_KEY, "No API key configured in Key Vault");
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);
            headers.set("HTTP-Referer", httpReferer);
            headers.set("X-Title", title);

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
            return OpenRouterResult.ok(content);
        } catch (RestClientResponseException e) {
            String detail = "HTTP " + e.getStatusCode().value();
            log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.HTTP_ERROR, detail);
            return OpenRouterResult.fail(OpenRouterResult.Status.HTTP_ERROR, detail);
        } catch (Exception e) {
            String detail = e.getClass().getSimpleName() + ": " + e.getMessage();
            log.warn("[OPENROUTER] status={} detail={}", OpenRouterResult.Status.EXCEPTION, detail);
            return OpenRouterResult.fail(OpenRouterResult.Status.EXCEPTION, detail);
        }
    }
}
