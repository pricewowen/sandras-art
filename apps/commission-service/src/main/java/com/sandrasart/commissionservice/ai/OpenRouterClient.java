package com.sandrasart.commissionservice.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Component
public class OpenRouterClient {

    private static final Logger log = LoggerFactory.getLogger(OpenRouterClient.class);
    private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
    private static final String MODEL = "openai/gpt-4o-mini";

    private final AISettingsClient aiSettingsClient;
    private final RestTemplate restTemplate = new RestTemplate();

    public OpenRouterClient(AISettingsClient aiSettingsClient) {
        this.aiSettingsClient = aiSettingsClient;
    }

    public String complete(String systemPrompt, String userPrompt) {
        String apiKey = aiSettingsClient.getApiKey();
        if (apiKey == null) {
            log.warn("[OPENROUTER] No API key configured, skipping AI call");
            return null;
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + apiKey);
            headers.set("HTTP-Referer", "https://sandrasart.ca");
            headers.set("X-Title", "Sandra's Art Admin Assistance");

            Map<String, Object> body = Map.of(
                    "model", MODEL,
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)
                    ),
                    "response_format", Map.of("type", "json_object")
            );

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(
                    OPENROUTER_URL, new HttpEntity<>(body, headers), Map.class);

            if (response == null) return null;

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
            if (choices == null || choices.isEmpty()) return null;

            @SuppressWarnings("unchecked")
            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            if (message == null) return null;

            return (String) message.get("content");
        } catch (Exception e) {
            log.warn("[OPENROUTER] Call failed: {}", e.getMessage());
            return null;
        }
    }
}