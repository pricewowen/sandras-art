package com.sandrasart.commissionservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.commissionservice.ai.OpenRouterClient;
import com.sandrasart.commissionservice.dto.AICommissionCheckResponse;
import com.sandrasart.commissionservice.dto.AICommissionSummaryResponse;
import com.sandrasart.commissionservice.dto.AIModerateRequest;
import com.sandrasart.commissionservice.dto.AIModerateResponse;
import com.sandrasart.commissionservice.dto.ApiResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.service.CommissionService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

// AI draft-assistance for admin — commission detail checks, summaries, and
// content moderation. Every response is a draft for Sandra to review; nothing
// is auto-sent to the customer. Requires ADMIN/SUPER_ADMIN JWT via gateway.
// Gated by ai.admin-assistance.enabled.
@RestController
@RequestMapping("/admin/ai")
public class AIAssistanceController {

    private static final Logger log = LoggerFactory.getLogger(AIAssistanceController.class);

    private final OpenRouterClient openRouterClient;
    private final CommissionService commissionService;
    private final boolean aiEnabled;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AIAssistanceController(
            OpenRouterClient openRouterClient,
            CommissionService commissionService,
            @Value("${ai.admin-assistance.enabled:false}") boolean aiEnabled) {
        this.openRouterClient = openRouterClient;
        this.commissionService = commissionService;
        this.aiEnabled = aiEnabled;
    }

    @PostMapping("/commission-check/{id}")
    public ApiResponse<AICommissionCheckResponse> commissionCheck(@PathVariable String id) {
        if (!aiEnabled) {
            return ApiResponse.ok(new AICommissionCheckResponse(List.of(), List.of()),
                    "AI assistance is disabled.");
        }

        Commission c = commissionService.resolve(id);

        String systemPrompt = "You are an assistant helping a wood mosaic artist review incoming "
                + "commission requests before replying. Given the request details, identify any "
                + "missing or vague details (e.g. no dimensions, budget range too broad, timeline "
                + "unclear). Respond with a JSON object with exactly two fields: \"flaggedFields\" "
                + "(an array of short field names that are missing or vague) and \"suggestedQuestions\" "
                + "(an array of short follow-up questions to include in a reply). If everything looks "
                + "clear, return empty arrays for both. Respond with JSON only, no other text.";

        String userPrompt = buildCommissionSummaryPrompt(c);

        String raw = openRouterClient.complete(systemPrompt, userPrompt);
        if (raw == null) {
            log.warn("[AI COMMISSION CHECK] OpenRouter unavailable, returning empty suggestion");
            return ApiResponse.ok(new AICommissionCheckResponse(List.of(), List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(raw);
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
            return ApiResponse.ok(new AICommissionCheckResponse(List.of(), List.of()),
                    "AI suggestion unavailable right now — try again later.");
        }
    }

    @GetMapping("/commission-summary/{id}")
    public ApiResponse<AICommissionSummaryResponse> commissionSummary(@PathVariable String id) {
        if (!aiEnabled) {
            return ApiResponse.ok(new AICommissionSummaryResponse(null), "AI assistance is disabled.");
        }

        Commission c = commissionService.resolve(id);

        String systemPrompt = "You are an assistant helping a wood mosaic artist quickly scan "
                + "incoming commission requests. Given the request details, respond with a JSON "
                + "object with exactly one field: \"summary\" (a 2-3 sentence summary of what the "
                + "customer is asking for, suitable for a quick scan in an admin inbox). Respond "
                + "with JSON only, no other text.";

        String userPrompt = buildCommissionSummaryPrompt(c);

        String raw = openRouterClient.complete(systemPrompt, userPrompt);
        if (raw == null) {
            log.warn("[AI COMMISSION SUMMARY] OpenRouter unavailable, returning empty suggestion");
            return ApiResponse.ok(new AICommissionSummaryResponse(null),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(raw);
            String summary = node.has("summary") ? node.get("summary").asText() : null;
            return ApiResponse.ok(new AICommissionSummaryResponse(summary),
                    "Draft summary — for quick reference only.");
        } catch (Exception e) {
            log.warn("[AI COMMISSION SUMMARY] Failed to parse OpenRouter response: {}", e.getMessage());
            return ApiResponse.ok(new AICommissionSummaryResponse(null),
                    "AI suggestion unavailable right now — try again later.");
        }
    }

    @PostMapping("/moderate")
    public ApiResponse<AIModerateResponse> moderate(@Valid @RequestBody AIModerateRequest req) {
        if (!aiEnabled) {
            return ApiResponse.ok(new AIModerateResponse(false, "AI assistance is disabled.", "low"),
                    "AI assistance is disabled.");
        }

        String systemPrompt = "You are a content moderation assistant for a small wood mosaic art "
                + "business. Given a piece of customer-submitted text (e.g. a commission description), "
                + "check for offensive language, spam, or inappropriate content. Respond with a JSON "
                + "object with exactly three fields: \"flagged\" (boolean), \"reason\" (a short "
                + "explanation, empty string if not flagged), and \"confidence\" (one of: low, medium, "
                + "high). Respond with JSON only, no other text.";

        String raw = openRouterClient.complete(systemPrompt, req.getText());
        if (raw == null) {
            log.warn("[AI MODERATE] OpenRouter unavailable, returning unflagged default");
            return ApiResponse.ok(new AIModerateResponse(false, "", "low"),
                    "AI moderation unavailable right now — content was not checked.");
        }

        try {
            JsonNode node = objectMapper.readTree(raw);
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

    private static String nullToUnknown(String value) {
        return value == null || value.isBlank() ? "not provided" : value;
    }
}