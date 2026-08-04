package com.sandrasart.artworkservice.dto;

import java.math.BigDecimal;
import java.util.Map;

// Facet payload for GET /artworks/facets, used by browse filter sidebars on shop and
// portfolio. Price and date bounds come from the listing type alone so sliders keep
// their full range, while counts and totalMatches come from the active filter set for
// chip badges. Built by ArtworkService from active rows.
public class ArtworkFacetsResponse {

    // Lowest artwork price across the whole listing type, ignoring active filters so the price slider keeps its full range.
    private BigDecimal priceMin;
    // Highest artwork price across the whole listing type, same full-range rule as priceMin.
    private BigDecimal priceMax;
    // Earliest artwork date across the whole listing type, same full-range rule as price bounds.
    private String dateMin;
    // Latest artwork date across the whole listing type, same full-range rule as dateMin.
    private String dateMax;
    // Count of artworks that pass the full current filter set, shown in the browse results header.
    private long totalMatches;
    // Category name to match count under current filters, feeds BrowseFilterChips on the frontend.
    private Map<String, Long> categoryCounts;
    // Medium name to match count under current filters, same chip use as categoryCounts.
    private Map<String, Long> mediumCounts;
    // Style name to match count under current filters, same chip use as categoryCounts.
    private Map<String, Long> styleCounts;
    // Shop status name (available, sold, reserved) to match count for the status filter chip.
    private Map<String, Long> statusCounts;

    // No-arg constructor kept for Jackson deserialization.
    public ArtworkFacetsResponse() {
    }

    public ArtworkFacetsResponse(
            BigDecimal priceMin,
            BigDecimal priceMax,
            String dateMin,
            String dateMax,
            long totalMatches,
            Map<String, Long> categoryCounts,
            Map<String, Long> mediumCounts,
            Map<String, Long> styleCounts,
            Map<String, Long> statusCounts) {
        this.priceMin = priceMin;
        this.priceMax = priceMax;
        this.dateMin = dateMin;
        this.dateMax = dateMax;
        this.totalMatches = totalMatches;
        this.categoryCounts = categoryCounts;
        this.mediumCounts = mediumCounts;
        this.styleCounts = styleCounts;
        this.statusCounts = statusCounts;
    }

    public BigDecimal getPriceMin() { return priceMin; }
    public void setPriceMin(BigDecimal priceMin) { this.priceMin = priceMin; }
    public BigDecimal getPriceMax() { return priceMax; }
    public void setPriceMax(BigDecimal priceMax) { this.priceMax = priceMax; }
    public String getDateMin() { return dateMin; }
    public void setDateMin(String dateMin) { this.dateMin = dateMin; }
    public String getDateMax() { return dateMax; }
    public void setDateMax(String dateMax) { this.dateMax = dateMax; }
    public long getTotalMatches() { return totalMatches; }
    public void setTotalMatches(long totalMatches) { this.totalMatches = totalMatches; }
    public Map<String, Long> getCategoryCounts() { return categoryCounts; }
    public void setCategoryCounts(Map<String, Long> categoryCounts) { this.categoryCounts = categoryCounts; }
    public Map<String, Long> getMediumCounts() { return mediumCounts; }
    public void setMediumCounts(Map<String, Long> mediumCounts) { this.mediumCounts = mediumCounts; }
    public Map<String, Long> getStyleCounts() { return styleCounts; }
    public void setStyleCounts(Map<String, Long> styleCounts) { this.styleCounts = styleCounts; }
    public Map<String, Long> getStatusCounts() { return statusCounts; }
    public void setStatusCounts(Map<String, Long> statusCounts) { this.statusCounts = statusCounts; }
}
