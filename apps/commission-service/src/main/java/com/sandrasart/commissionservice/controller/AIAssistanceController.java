package com.sandrasart.commissionservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.ai.AISettingsClient;
import com.sandrasart.ai.OpenRouterClient;
import com.sandrasart.ai.OpenRouterResult;
import com.sandrasart.commissionservice.dto.AICommissionCheckResponse;
import com.sandrasart.commissionservice.dto.AICommissionSummaryResponse;
import com.sandrasart.commissionservice.dto.AIModerateRequest;
import com.sandrasart.commissionservice.dto.AIModerateResponse;
import com.sandrasart.common.ApiResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.service.CommissionService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

// Admin AI draft helpers for commission review. Locked to ADMIN and SUPER_ADMIN in SecurityConfig.
// Soft-fail style: disabled AI or OpenRouter errors return empty drafts, not hard 500s.
@RestController
@RequestMapping("/admin/ai")
public class AIAssistanceController {

    private static final Logger log = LoggerFactory.getLogger(AIAssistanceController.class);

    // Calls OpenRouter with the shared model settings from auth-service.
    private final OpenRouterClient openRouterClient;
    // Live toggle and key fetch from auth-service. When disabled, endpoints soft-return empty drafts.
    private final AISettingsClient aiSettingsClient;
    // Loads the commission row so prompts include the real brief.
    private final CommissionService commissionService;
    // Parses model JSON into the typed response DTOs.
    private final ObjectMapper objectMapper;

    public AIAssistanceController(
            OpenRouterClient openRouterClient,
            AISettingsClient aiSettingsClient,
            CommissionService commissionService,
            ObjectMapper objectMapper) {
        this.openRouterClient = openRouterClient;
        this.aiSettingsClient = aiSettingsClient;
        this.commissionService = commissionService;
        this.objectMapper = objectMapper;
    }

    // Admin AI hop. Flags vague fields and suggests follow-up questions before offer or decline.
    // Never auto-sends to the customer. Draft only for the admin UI.
    @PostMapping("/commission-check/{id}")
    public ApiResponse<AICommissionCheckResponse> commissionCheck(@PathVariable String id) {
        // Soft skip when studio toggled AI off in admin settings.
        if (!aiSettingsClient.isEnabled()) {
            return ApiResponse.ok(new AICommissionCheckResponse(List.of(), List.of()),
                    "AI assistance is disabled.");
        }

        // Resolve SR… public code or legacy numeric id, same as admin detail.
        Commission c = commissionService.resolve(id);

        String systemPrompt = "You are an assistant helping a wood mosaic artist review incoming "
                + "commission requests before replying. Given the request details, identify any "
                + "missing or vague details (e.g. no dimensions, budget range too broad, timeline "
                + "unclear). Respond with a JSON object with exactly two fields: \"flaggedFields\" "
                + "(an array of short field names that are missing or vague) and \"suggestedQuestions\" "
                + "(an array of short follow-up questions to include in a reply). If everything looks "
                + "clear, return empty arrays for both. Respond with JSON only, no other text.";

        // OpenRouter hop. Brief text is the user message. System prompt sets JSON shape.
        OpenRouterResult result = openRouterClient.complete(systemPrompt, buildCommissionSummaryPrompt(c));
        if (!result.isOk()) {
            log.warn("[AI COMMISSION CHECK] status={} detail={}", result.status(), result.detail());
            // Soft-fail so the admin inbox still loads without a hard error banner.
            return ApiResponse.ok(new AICommissionCheckResponse(List.of(), List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(result.content());
            List<String> flaggedFields = new ArrayList<>();
            if (node.has("flaggedFields") && node.get("flaggedFields").isArray()) {
                node.get("flaggedFields").forEach(f -> flaggedFields.add(f.asText()));
            }
            List<String> suggestedQuestions = new ArrayList<>();
            if (node.has("suggestedQuestions") && node.get("suggestedQuestions").isArray()) {
                node.get("suggestedQuestions").forEach(q -> suggestedQuestions.add(q.asText()));
            }
            return ApiResponse.ok(new AICommissionCheckResponse(flaggedFields, suggestedQuestions),
                    "Draft review — check before replying.");
        } catch (Exception e) {
            log.warn("[AI COMMISSION CHECK] Failed to parse OpenRouter response: {}", e.getMessage());
            // Soft-fail on bad JSON so a model glitch does not break the page.
            return ApiResponse.ok(new AICommissionCheckResponse(List.of(), List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }
    }

    // Admin AI hop. Short inbox summary for a single commission. Draft only.
    @GetMapping("/commission-summary/{id}")
    public ApiResponse<AICommissionSummaryResponse> commissionSummary(@PathVariable String id) {
        if (!aiSettingsClient.isEnabled()) {
            return ApiResponse.ok(new AICommissionSummaryResponse(null), "AI assistance is disabled.");
        }

        Commission c = commissionService.resolve(id);

        String systemPrompt = "You are an assistant helping a wood mosaic artist quickly scan "
                + "incoming commission requests. Given the request details, respond with a JSON "
                + "object with exactly one field: \"summary\" (a 2-3 sentence summary of what the "
                + "customer is asking for, suitable for a quick scan in an admin inbox). Respond "
                + "with JSON only, no other text.";

        OpenRouterResult result = openRouterClient.complete(systemPrompt, buildCommissionSummaryPrompt(c));
        if (!result.isOk()) {
            log.warn("[AI COMMISSION SUMMARY] status={} detail={}", result.status(), result.detail());
            return ApiResponse.ok(new AICommissionSummaryResponse(null),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(result.content());
            String summary = node.has("summary") ? node.get("summary").asText() : null;
            return ApiResponse.ok(new AICommissionSummaryResponse(summary),
                    "Draft summary — for quick reference only.");
        } catch (Exception e) {
            log.warn("[AI COMMISSION SUMMARY] Failed to parse OpenRouter response: {}", e.getMessage());
            return ApiResponse.ok(new AICommissionSummaryResponse(null),
                    "AI suggestion unavailable right now — try again later.");
        }
    }

    // Admin AI hop. Soft moderation of free-text (description or reply drafts). Advisory only.
    @PostMapping("/moderate")
    public ApiResponse<AIModerateResponse> moderate(@Valid @RequestBody AIModerateRequest req) {
        if (!aiSettingsClient.isEnabled()) {
            return ApiResponse.ok(new AIModerateResponse(false, "AI assistance is disabled.", "low"),
                    "AI assistance is disabled.");
        }

        String systemPrompt = "You are a content moderation assistant for a small wood mosaic art "
                + "business. Given a piece of customer-submitted text (e.g. a commission description), "
                + "check for offensive language, spam, or inappropriate content. Respond with a JSON "
                + "object with exactly three fields: \"flagged\" (boolean), \"reason\" (a short "
                + "explanation, empty string if not flagged), and \"confidence\" (one of: low, medium, "
                + "high). Respond with JSON only, no other text.";

        // User message is the raw text from the admin UI or commission brief.
        OpenRouterResult result = openRouterClient.complete(systemPrompt, req.getText());
        if (!result.isOk()) {
            log.warn("[AI MODERATE] status={} detail={}", result.status(), result.detail());
            // Soft-fail as not flagged so create or offer flows are not blocked by AI outages.
            return ApiResponse.ok(new AIModerateResponse(false, "", "low"),
                    "AI moderation unavailable right now — content was not checked.");
        }

        try {
            JsonNode node = objectMapper.readTree(result.content());
            boolean flagged = node.has("flagged") && node.get("flagged").asBoolean();
            String reason = node.has("reason") ? node.get("reason").asText() : "";
            String confidence = node.has("confidence") ? node.get("confidence").asText() : "low";
            return ApiResponse.ok(new AIModerateResponse(flagged, reason, confidence), null);
        } catch (Exception e) {
            log.warn("[AI MODERATE] Failed to parse OpenRouter response: {}", e.getMessage());
            return ApiResponse.ok(new AIModerateResponse(false, "", "low"),
                    "AI moderation unavailable right now — content was not checked.");
        }
    }

    // Builds the user prompt from commission brief fields. Missing values become "not provided".
    private static String buildCommissionSummaryPrompt(Commission c) {
        return String.format(
                "Piece type: %s%nDimensions: %s%nColor preferences: %s%nStyle preferences: %s%n"
                        + "Timeline: %s%nBudget range: %s%nDescription: %s",
                nullToUnknown(c.getPieceType()),
                nullToUnknown(c.getDimensions()),
                nullToUnknown(c.getColorPreferences()),
                nullToUnknown(c.getStylePreferences()),
                nullToUnknown(c.getTimeline()),
                nullToUnknown(c.getBudgetRange()),
                nullToUnknown(c.getDescription()));
    }

    // Keeps the model from inventing details when a column is blank.
    private static String nullToUnknown(String value) {
        return value == null || value.isBlank() ? "not provided" : value;
    }
}
