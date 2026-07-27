package com.sandrasart.artworkservice.dto;

import java.util.List;

// Draft suggestion from OpenRouter. Admin reviews and edits before saving.
// Never auto-applied to the artwork row.
public class AIDescribeResponse {

    // Always true so the frontend treats values as suggestions, not saved state.
    private final boolean draft = true;

    // Suggested product description text for the admin form.
    private final String description;

    // Up to five short style tags suggested alongside the description.
    private final List<String> tags;

    public AIDescribeResponse(String description, List<String> tags) {
        this.description = description;
        this.tags = tags;
    }

    public boolean isDraft() { return draft; }
    public String getDescription() { return description; }
    public List<String> getTags() { return tags; }
}
