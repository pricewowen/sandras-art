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

        // Catalog filters only. No sales or marketing language.
        String systemPrompt = "You help label Sandra Armstrong wood mosaic pieces for a studio catalog. "
                + "Given a title, medium, and dimensions, respond with a JSON object with exactly two fields: "
                + "\"category\" (one of: wall-art, table only — never sculpture or other) and "
                + "\"tags\" (an array of up to 5 short factual style tags such as materials, form, or motif — "
                + "not marketing words like luxury, stunning, elegant, or centerpiece). "
                + "If the input is hate speech, violent, or unrelated to wood mosaic art or furniture, "
                + "return \"category\": null and an empty tags array. Respond with JSON only, no other text.";

        // User prompt is built from the admin form fields already filled in.
        String userPrompt = String.format(
                "Title: %s%nMaterials: %s%nDimensions: %s",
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
            return ApiResponse.ok(new AIDescribeResponse(null, (String) null), "AI assistance is disabled.");
        }

        String listingType = req.getListingType() == null ? "" : req.getListingType().trim().toLowerCase();
        boolean portfolio = listingType.equals("portfolio");

        // Match seed catalog voice: one factual sentence about form, materials, and look.
        // Never sales pitch, CTA, or "buy this" language. Portfolio is showcase only.
        String listingGuidance = portfolio
                ? "This is a portfolio showcase piece, not for sale. Describe the work only. "
                        + "Do not mention buying, price, shop, gift, investment, or transforming a room. "
                : "This may appear in the shop catalog. Still write a factual piece note, not an ad. "
                        + "Do not use sales pitch, CTA, or room-makeover language. ";

        // Style is one or more freeform aesthetic keywords (catalog Style field).
        // Not materials, not category (wall-art / table).
        String systemPrompt = "You write short catalog notes for Sandra Armstrong wood mosaic art, "
                + "matching this studio voice: one or two plain sentences about what the piece is, "
                + "how it is made or arranged, materials, and visual detail. "
                + "Good examples: "
                + "\"Vertical wall panel with honey-toned tree rings flowing upward in warm amber and walnut tones.\" "
                + "\"Tall cascade of pine and ash cookies stepping down the panel with cool epoxy seams.\" "
                + "\"Compact round side table with radial tree-ring mosaic top and sturdy hardwood base.\" "
                + listingGuidance
                + "Avoid: business pitch, hype adjectives (stunning, elegant, luxurious, captivating), "
                + "\"transform your space\", centerpiece claims, lifestyle marketing, or asking the reader to buy. "
                + "Respond with a JSON object with exactly two fields: "
                + "\"description\" (1–2 sentences in that voice) and "
                + "\"style\" (one to three short aesthetic keywords for the Style field, comma-separated — "
                + "examples: contemporary, organic, avant garde or abstract, minimalist. "
                + "Never use materials, wood names, epoxy, colors, wall-art, table, or category values as style). "
                + "If the input is hate speech, violent, or unrelated to wood mosaic art or furniture, "
                + "return an empty description and empty style. Respond with JSON only, no other text.";

        String userPrompt = String.format(
                "Title: %s%nMaterials: %s%nDimensions: %s%nCategory: %s%nListing type: %s",
                req.getTitle(),
                req.getMedium() == null ? "unknown" : req.getMedium(),
                req.getDimensions() == null ? "unknown" : req.getDimensions(),
                req.getCategory() == null ? "unknown" : req.getCategory(),
                portfolio ? "portfolio (showcase, not for sale)"
                        : listingType.isBlank() ? "shop catalog" : listingType + " catalog");

        OpenRouterResult result = openRouterClient.complete(systemPrompt, userPrompt);
        if (!result.isOk()) {
            log.warn("[AI DESCRIBE] status={} detail={}", result.status(), result.detail());
            return ApiResponse.ok(new AIDescribeResponse(null, (String) null),
                    "AI suggestion unavailable right now — try again later.");
        }

        try {
            JsonNode node = objectMapper.readTree(result.content());
            String description = node.has("description") ? node.get("description").asText() : null;
            String style = null;
            if (node.has("style") && !node.get("style").isNull()) {
                style = node.get("style").asText();
                if (style != null) {
                    style = style.trim();
                    if (style.isEmpty()) {
                        style = null;
                    }
                }
            }
            // Reject category / material bleed into style.
            if (style != null && isInvalidStyleLabel(style)) {
                style = null;
            }
            // Draft only. Admin edits before saving the artwork row.
            return ApiResponse.ok(new AIDescribeResponse(description, style),
                    "Draft description — review and edit before saving.");
        } catch (Exception e) {
            log.warn("[AI DESCRIBE] Failed to parse OpenRouter response: {}", e.getMessage());
            return ApiResponse.ok(new AIDescribeResponse(null, (String) null),
                    "AI suggestion unavailable right now — try again later.");
        }
    }

    // Style must be aesthetic keywords, not category alone or a materials dump.
    private static boolean isInvalidStyleLabel(String style) {
        String normalized = style.trim().toLowerCase();
        if (normalized.equals("wall-art")
                || normalized.equals("wall art")
                || normalized.equals("table")
                || normalized.equals("tables")
                || normalized.equals("shop")
                || normalized.equals("portfolio")) {
            return true;
        }
        // Reject when every token looks like a material rather than an aesthetic word.
        String[] parts = normalized.split("\\s*,\\s*");
        int materialHits = 0;
        for (String part : parts) {
            if (part.isEmpty()) continue;
            if (part.contains("walnut")
                    || part.contains("maple")
                    || part.contains("oak")
                    || part.contains("epoxy")
                    || part.contains("resin")
                    || part.contains("birch")
                    || part.contains("cedar")
                    || part.contains("cherry")
                    || part.contains("ash")
                    || part.contains("pine")
                    || part.equals("wood")
                    || part.equals("hardwood")) {
                materialHits++;
            }
        }
        return parts.length > 0 && materialHits == parts.length;
    }
}
