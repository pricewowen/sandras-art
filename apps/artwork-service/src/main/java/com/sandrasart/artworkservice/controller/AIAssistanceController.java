package com.sandrasart.artworkservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.ai.AISettingsClient;
import com.sandrasart.ai.OpenRouterClient;
import com.sandrasart.ai.OpenRouterResult;
import com.sandrasart.artworkservice.dto.AICategorizeRequest;
import com.sandrasart.artworkservice.dto.AICategorizeResponse;
import com.sandrasart.artworkservice.dto.AIDescribeRequest;
import com.sandrasart.artworkservice.dto.AIDescribeResponse;
import com.sandrasart.common.ApiResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

// AI draft assistance for admin. Categorize and describe artworks before save.
// SecurityConfig requires JWT ADMIN or SUPER_ADMIN on /admin/ai/**.
// Every response is a draft for Sandra to review. Nothing is auto-applied to the catalog.
@RestController
@RequestMapping("/admin/ai")
public class AIAssistanceController {

    private static final Logger log = LoggerFactory.getLogger(AIAssistanceController.class);

    // Calls OpenRouter with the model from application.properties.
    private final OpenRouterClient openRouterClient;
    // Reads the admin AI enabled flag from auth-service settings.
    private final AISettingsClient aiSettingsClient;
    // Parses the JSON draft returned by the model.
    private final ObjectMapper objectMapper;

    public AIAssistanceController(
            OpenRouterClient openRouterClient,
            AISettingsClient aiSettingsClient,
            ObjectMapper objectMapper) {
        this.openRouterClient = openRouterClient;
        this.aiSettingsClient = aiSettingsClient;
        this.objectMapper = objectMapper;
    }

    // Admin hop. Title, medium, and dimensions in, draft category and tags out.
    // Soft-fails to an empty draft when AI is off or the model call fails.
    @PostMapping("/categorize")
    public ApiResponse<AICategorizeResponse> categorize(@Valid @RequestBody AICategorizeRequest req) {
        // Feature flag hop to auth-service. Disabled means no OpenRouter call.
        if (!aiSettingsClient.isEnabled()) {
            return ApiResponse.ok(new AICategorizeResponse(null, List.of()), "AI assistance is disabled.");
        }

        // Prompt constrains category to wall-art or table so shop filters stay consistent.
        String systemPrompt = "You are an assistant helping categorize handcrafted wood mosaic "
                + "artwork for an online store. Given a title, medium, and dimensions, respond with "
                + "a JSON object with exactly two fields: \"category\" (one of: wall-art, table only — "
                + "never sculpture or other) and \"tags\" (an array of up to 5 short style tags). "
                + "Respond with JSON only, no other text.";

        // User prompt is built from the admin form fields already filled in.
        String userPrompt = String.format(
                "Title: %s%nMedium: %s%nDimensions: %s",
                req.getTitle(),
                req.getMedium() == null ? "unknown" : req.getMedium(),
                req.getDimensions() == null ? "unknown" : req.getDimensions());

        // Outbound hop to OpenRouter. Key comes from auth-service via AISettingsClient wiring.
        OpenRouterResult result = openRouterClient.complete(systemPrompt, userPrompt);
        if (!result.isOk()) {
            // Soft-fail. Admin form stays usable without a hard 500.
            log.warn("[AI CATEGORIZE] status={} detail={}", result.status(), result.detail());
            return ApiResponse.ok(new AICategorizeResponse(null, List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(result.content());
            String category = node.has("category") ? node.get("category").asText() : null;
            // Drop anything outside the allowed shop category set.
            if (category != null
                    && !category.equals("wall-art")
                    && !category.equals("table")) {
                category = null;
            }
            List<String> tags = new ArrayList<>();
            if (node.has("tags") && node.get("tags").isArray()) {
                node.get("tags").forEach(t -> tags.add(t.asText()));
            }
            // Draft only. Admin must copy values into the create form manually.
            return ApiResponse.ok(new AICategorizeResponse(category, tags),
                    "Draft suggestion — review before applying.");
        } catch (Exception e) {
            // Bad model JSON becomes an empty draft, not a thrown error.
            log.warn("[AI CATEGORIZE] Failed to parse OpenRouter response: {}", e.getMessage());
            return ApiResponse.ok(new AICategorizeResponse(null, List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }
    }

    // Admin hop. Title and product fields in, draft description and tags out.
    // Soft-fails the same way as categorize when AI is off or the model fails.
    @PostMapping("/describe")
    public ApiResponse<AIDescribeResponse> describe(@Valid @RequestBody AIDescribeRequest req) {
        if (!aiSettingsClient.isEnabled()) {
            return ApiResponse.ok(new AIDescribeResponse(null, List.of()), "AI assistance is disabled.");
        }

        String systemPrompt = "You are an assistant helping write draft product descriptions for "
                + "handcrafted wood mosaic artwork on an online store. Given a title, medium, "
                + "dimensions, and category, respond with a JSON object with exactly two fields: "
                + "\"description\" (a warm, concise 2-3 sentence description) and \"tags\" (an array "
                + "of up to 5 short style tags). Respond with JSON only, no other text.";

        String userPrompt = String.format(
                "Title: %s%nMedium: %s%nDimensions: %s%nCategory: %s",
                req.getTitle(),
                req.getMedium() == null ? "unknown" : req.getMedium(),
                req.getDimensions() == null ? "unknown" : req.getDimensions(),
                req.getCategory() == null ? "unknown" : req.getCategory());

        OpenRouterResult result = openRouterClient.complete(systemPrompt, userPrompt);
        if (!result.isOk()) {
            log.warn("[AI DESCRIBE] status={} detail={}", result.status(), result.detail());
            return ApiResponse.ok(new AIDescribeResponse(null, List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(result.content());
            String description = node.has("description") ? node.get("description").asText() : null;
            List<String> tags = new ArrayList<>();
            if (node.has("tags") && node.get("tags").isArray()) {
                node.get("tags").forEach(t -> tags.add(t.asText()));
            }
            // Draft only. Admin edits before saving the artwork row.
            return ApiResponse.ok(new AIDescribeResponse(description, tags),
                    "Draft description — review and edit before saving.");
        } catch (Exception e) {
            log.warn("[AI DESCRIBE] Failed to parse OpenRouter response: {}", e.getMessage());
            return ApiResponse.ok(new AIDescribeResponse(null, List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }
    }
}
