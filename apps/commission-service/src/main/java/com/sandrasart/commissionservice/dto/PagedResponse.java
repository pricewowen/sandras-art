package com.sandrasart.commissionservice.dto;

import java.util.List;

// Paginated list wrapper for admin GET /commissions.
public class PagedResponse<T> {

    // Current page of commission rows with images attached.
    private List<T> items;
    // Zero based page index from the request.
    private int page;
    // Page size from the request.
    private int size;
    // Total rows matching the filter across all pages.
    private long totalItems;
    // Derived page count from totalItems and size.
    private int totalPages;

    // Builds the wrapper and computes totalPages in one shot.
    public PagedResponse(List<T> items, int page, int size, long totalItems) {
        this.items = items;
        this.page = page;
        this.size = size;
        this.totalItems = totalItems;
        this.totalPages = size > 0 ? (int) Math.ceil((double) totalItems / size) : 0;
    }

    public List<T> getItems() { return items; }
    public int getPage() { return page; }
    public int getSize() { return size; }
    public long getTotalItems() { return totalItems; }
    public int getTotalPages() { return totalPages; }
}
