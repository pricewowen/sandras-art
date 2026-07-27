package com.sandrasart.artworkservice.dto;

import java.util.List;

// Draft suggestion from OpenRouter. Admin reviews and accepts or ignores.
// Never auto-applied to the artwork row.
public class AICategorizeResponse {

    // Always true so the frontend treats values as suggestions, not saved state.
    private final boolean draft = true;

    // Suggested category. Controller only keeps wall-art or table.
    private final String category;

    // Up to five short style tags suggested alongside the category.
    private final List<String> tags;

    public AICategorizeResponse(String category, List<String> tags) {
        this.category = category;
        this.tags = tags;
    }

    public boolean isDraft() { return draft; }
    public String getCategory() { return category; }
    public List<String> getTags() { return tags; }
}
