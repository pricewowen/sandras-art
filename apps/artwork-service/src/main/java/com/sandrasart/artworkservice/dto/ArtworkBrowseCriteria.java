package com.sandrasart.artworkservice.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

// Optional filter set for GET /artworks, /artworks/facets, and browse-style queries.
// ArtworkController builds one of these from query params, then ArtworkSpecifications
// turns it into a JPA Specification<Artwork>.
public class ArtworkBrowseCriteria {

    // "shop" or "commission", picks which price/date facet bounds apply.
    private String listing;
    // Category names to filter by, matched with OR semantics.
    private List<String> categories = new ArrayList<>();
    // Medium names to filter by, matched with OR semantics.
    private List<String> mediums = new ArrayList<>();
    // Style names to filter by, matched with OR semantics.
    private List<String> styles = new ArrayList<>();
    // Shop-only status filter such as available or sold, ignored for commission listing.
    private String shopStatus;
    // Free-text search term matched against title and description in ArtworkSpecifications.
    private String q;
    // Lower bound for the price range filter, inclusive.
    private BigDecimal minPrice;
    // Upper bound for the price range filter, inclusive.
    private BigDecimal maxPrice;
    // Earliest artwork date to include, inclusive.
    private LocalDate from;
    // Latest artwork date to include, inclusive.
    private LocalDate to;
    // Frame shape filter (rectangle, round, ...), combined with the width/height/diameter fields below.
    private String shape;
    // Width filter for rectangle pieces, paired with dimUnit.
    private Double dimWidth;
    // Height filter for rectangle pieces, paired with dimUnit.
    private Double dimHeight;
    // Diameter filter for circle pieces, paired with dimUnit.
    private Double dimDiameter;
    // Unit for the dimension filters, defaults to inches to match the frontend size picker.
    private String dimUnit = "in";
    // Sort key applied in ArtworkSpecifications, defaults to newest first.
    private String sort = "newest";

    // Builds criteria from raw controller params. Blank strings and unparsable
    // dates are dropped rather than rejected, matching the lenient FE query parsing.
    public static ArtworkBrowseCriteria of(
            List<String> category,
            String listing,
            String shopStatus,
            List<String> medium,
            List<String> style,
            String q,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String from,
            String to,
            String shape,
            Double w,
            Double h,
            Double d,
            String unit,
            String sort) {
        ArtworkBrowseCriteria criteria = new ArtworkBrowseCriteria();
        criteria.setListing(blankToNull(listing));
        criteria.setCategories(expandList(category));
        criteria.setMediums(expandList(medium));
        criteria.setStyles(expandList(style));
        criteria.setShopStatus(blankToNull(shopStatus));
        criteria.setQ(blankToNull(q));
        criteria.setMinPrice(minPrice);
        criteria.setMaxPrice(maxPrice);
        criteria.setFrom(parseDate(from));
        criteria.setTo(parseDate(to));
        criteria.setShape(blankToNull(shape));
        criteria.setDimWidth(w);
        criteria.setDimHeight(h);
        criteria.setDimDiameter(d);
        if (unit != null && !unit.isBlank()) {
            criteria.setDimUnit(unit.trim().toLowerCase());
        }
        if (sort != null && !sort.isBlank()) {
            criteria.setSort(sort.trim().toLowerCase());
        }
        return criteria;
    }

    // Flattens repeated params and comma-separated values into a clean list.
    private static List<String> expandList(List<String> raw) {
        List<String> cleaned = new ArrayList<>();
        if (raw == null) return cleaned;
        for (String value : raw) {
            if (value == null) continue;
            for (String part : value.split(",")) {
                String trimmed = part.trim();
                if (!trimmed.isEmpty()) cleaned.add(trimmed);
            }
        }
        return cleaned;
    }

    // Blank to null.
    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    // Accepts YYYY-MM-DD only. Malformed input is treated as "no filter" rather than a 400.
    private static LocalDate parseDate(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return LocalDate.parse(raw.trim());
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    // Has dimension filter.
    public boolean hasDimensionFilter() {
        return shape != null || dimWidth != null || dimHeight != null || dimDiameter != null;
    }

    public String getListing() { return listing; }
    public void setListing(String listing) { this.listing = listing; }
    public List<String> getCategories() { return categories; }
    public void setCategories(List<String> categories) { this.categories = categories; }
    public List<String> getMediums() { return mediums; }
    public void setMediums(List<String> mediums) { this.mediums = mediums; }
    public List<String> getStyles() { return styles; }
    public void setStyles(List<String> styles) { this.styles = styles; }
    public String getShopStatus() { return shopStatus; }
    public void setShopStatus(String shopStatus) { this.shopStatus = shopStatus; }
    public String getQ() { return q; }
    public void setQ(String q) { this.q = q; }
    public BigDecimal getMinPrice() { return minPrice; }
    public void setMinPrice(BigDecimal minPrice) { this.minPrice = minPrice; }
    public BigDecimal getMaxPrice() { return maxPrice; }
    public void setMaxPrice(BigDecimal maxPrice) { this.maxPrice = maxPrice; }
    public LocalDate getFrom() { return from; }
    public void setFrom(LocalDate from) { this.from = from; }
    public LocalDate getTo() { return to; }
    public void setTo(LocalDate to) { this.to = to; }
    public String getShape() { return shape; }
    public void setShape(String shape) { this.shape = shape; }
    public Double getDimWidth() { return dimWidth; }
    public void setDimWidth(Double dimWidth) { this.dimWidth = dimWidth; }
    public Double getDimHeight() { return dimHeight; }
    public void setDimHeight(Double dimHeight) { this.dimHeight = dimHeight; }
    public Double getDimDiameter() { return dimDiameter; }
    public void setDimDiameter(Double dimDiameter) { this.dimDiameter = dimDiameter; }
    public String getDimUnit() { return dimUnit; }
    public void setDimUnit(String dimUnit) { this.dimUnit = dimUnit; }
    public String getSort() { return sort; }
    public void setSort(String sort) { this.sort = sort; }
}
