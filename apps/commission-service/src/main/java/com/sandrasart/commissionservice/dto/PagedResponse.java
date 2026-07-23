package com.sandrasart.commissionservice.dto;

import java.util.List;

// Paginated list wrapper for admin GET /commissions
public class PagedResponse<T> {

    // Current page of commission rows
    private List<T> items;
    // Zero based page index from request
    private int page;
    // Page size from request
    private int size;
    // Total rows matching filter across all pages
    private long totalItems;
    // Derived page count from totalItems and size
    private int totalPages;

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

    public void setItems(List<T> items) { this.items = items; }
    public void setPage(int page) { this.page = page; }
    public void setSize(int size) { this.size = size; }
    public void setTotalItems(long totalItems) { this.totalItems = totalItems; }
    public void setTotalPages(int totalPages) { this.totalPages = totalPages; }
}
