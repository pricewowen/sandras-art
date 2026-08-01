package com.sandrasart.artworkservice.dto;

import java.math.BigDecimal;
import java.util.Map;

// Sidebar facet payload for GET /artworks/facets.
// Bounds (price/date min-max) come from the listing type alone so sliders keep full range.
// Counts and totalMatches come from the full current filter set for chip badges.
public class ArtworkFacetsResponse {

    private BigDecimal priceMin;
    private BigDecimal priceMax;
    private String dateMin;
    private String dateMax;
    private long totalMatches;
    private Map<String, Long> categoryCounts;
    private Map<String, Long> mediumCounts;
    private Map<String, Long> statusCounts;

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
            Map<String, Long> statusCounts) {
        this.priceMin = priceMin;
        this.priceMax = priceMax;
        this.dateMin = dateMin;
        this.dateMax = dateMax;
        this.totalMatches = totalMatches;
        this.categoryCounts = categoryCounts;
        this.mediumCounts = mediumCounts;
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
    public Map<String, Long> getStatusCounts() { return statusCounts; }
    public void setStatusCounts(Map<String, Long> statusCounts) { this.statusCounts = statusCounts; }
}
