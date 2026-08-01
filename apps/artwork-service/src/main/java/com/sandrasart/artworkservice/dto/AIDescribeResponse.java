package com.sandrasart.artworkservice.dto;

import java.util.List;

// Draft suggestion from OpenRouter. Admin reviews and edits before saving.
// Never auto-applied to the artwork row.
public class AIDescribeResponse {

    // Always true so the frontend treats values as suggestions, not saved state.
    private final boolean draft = true;

    // Suggested catalog description text for the admin form.
    private final String description;

    // Single freeform style label for the Style field (e.g. Abstract, Contemporary).
    private final String style;

    // Kept for older clients. Prefer style. Empty when unused.
    private final List<String> tags;

    public AIDescribeResponse(String description, String style) {
        this.description = description;
        this.style = style;
        this.tags = List.of();
    }

    public AIDescribeResponse(String description, List<String> tags) {
        this.description = description;
        this.style = null;
        this.tags = tags == null ? List.of() : tags;
    }

    public boolean isDraft() { return draft; }
    public String getDescription() { return description; }
    public String getStyle() { return style; }
    public List<String> getTags() { return tags; }
}
