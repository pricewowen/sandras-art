package com.sandrasart.commissionservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.ai.AISettingsClient;
import com.sandrasart.ai.OpenRouterClient;
import com.sandrasart.ai.OpenRouterResult;
import com.sandrasart.commissionservice.dto.AICommissionCheckResponse;
import com.sandrasart.commissionservice.dto.AICommissionDraftReplyRequest;
import com.sandrasart.commissionservice.dto.AICommissionDraftReplyResponse;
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
                + "unclear). Also flag hate speech, harassment, incitement of violence, or content "
                + "completely unrelated to commissioning wood mosaic art or furniture. Respond with "
                + "a JSON object with exactly two fields: \"flaggedFields\" (an array of short field "
                + "names that are missing, vague, unsafe, or off-topic) and \"suggestedQuestions\" "
                + "(an array of short follow-up questions to include in a reply, or empty if the "
                + "request should not be engaged). If everything looks clear and on-topic, return "
                + "empty arrays for both. Respond with JSON only, no other text.";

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
                + "customer is asking for, suitable for a quick scan in an admin inbox). If the "
                + "request includes hate speech, incitement of violence, or is completely unrelated "
                + "to wood mosaic art or furniture commissions, say that briefly in the summary "
                + "instead of inventing a normal project brief. Respond with JSON only, no other text.";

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

    // Admin AI hop. Draft a short customer-facing accept or decline message. Never auto-sent.
    @PostMapping("/commission-draft-reply/{id}")
    public ApiResponse<AICommissionDraftReplyResponse> commissionDraftReply(
            @PathVariable String id,
            @Valid @RequestBody AICommissionDraftReplyRequest req) {
        if (!aiSettingsClient.isEnabled()) {
            return ApiResponse.ok(new AICommissionDraftReplyResponse(null), "AI assistance is disabled.");
        }

        Commission c = commissionService.resolve(id);
        boolean accept = "accept".equalsIgnoreCase(req.getDecision());
        String offer = req.getOfferAmount() == null || req.getOfferAmount().isBlank()
                ? "not provided"
                : req.getOfferAmount().trim();

        String systemPrompt = "You are drafting a short email-style reply from a wood mosaic artist "
                + "to a customer about their commission request. Write in first person as the artist. "
                + "Keep it warm, clear, and brief (1-3 sentences). Do not use markdown, bullet lists, "
                + "or subject lines. Do not invent dimensions, materials, prices, or timelines that are "
                + "not in the request or the decision details. "
                + (accept
                        ? "This is an ACCEPT: confirm you can take the project, state the CAD offer "
                                + "amount clearly (prefix with CA$ when a number is given), and tell "
                                + "them to pay through their account to start. "
                        : "This is a DECLINE: politely decline, thank them for reaching out, and keep "
                                + "the door open for a future project when appropriate. Do not invent "
                                + "an offer amount. ")
                + "Respond with a JSON object with exactly one field: \"message\" (the reply text). "
                + "Respond with JSON only, no other text.";

        String userPrompt = buildCommissionSummaryPrompt(c)
                + String.format("%nDecision: %s%nOffer amount (CAD): %s",
                accept ? "accept" : "decline",
                offer);

        OpenRouterResult result = openRouterClient.complete(systemPrompt, userPrompt);
        if (!result.isOk()) {
            log.warn("[AI COMMISSION DRAFT REPLY] status={} detail={}", result.status(), result.detail());
            return ApiResponse.ok(new AICommissionDraftReplyResponse(null),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(result.content());
            String message = node.has("message") ? node.get("message").asText() : null;
            if (message != null && message.isBlank()) {
                message = null;
            }
            return ApiResponse.ok(new AICommissionDraftReplyResponse(message),
                    "Draft reply — review before sending.");
        } catch (Exception e) {
            log.warn("[AI COMMISSION DRAFT REPLY] Failed to parse OpenRouter response: {}", e.getMessage());
            return ApiResponse.ok(new AICommissionDraftReplyResponse(null),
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
                + "business. Given customer-submitted text (for example a commission brief), check "
                + "for hate speech, harassment, incitement of violence, illegal activity requests, "
                + "spam, sexual content involving minors, or content completely unrelated to "
                + "commissioning or purchasing handcrafted wood mosaic art, furniture, or related "
                + "studio work. Respond with a JSON object with exactly three fields: \"flagged\" "
                + "(boolean), \"reason\" (a short explanation, empty string if not flagged), and "
                + "\"confidence\" (one of: low, medium, high). Respond with JSON only, no other text.";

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

    // Builds the user prompt from every commission brief field the admin sees.
    // Description includes project vision, environment, and mounting when the form stored them.
    // Missing values become "not provided" so the model does not invent details.
    private static String buildCommissionSummaryPrompt(Commission c) {
        return String.format(
                "Piece type: %s%nDimensions: %s%n"
                        + "Materials and colours: %s%nInspiration: %s%n"
                        + "Timeline: %s%nBudget range: %s%n"
                        + "Full request text (project vision, environment, mounting, and notes): %s",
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
