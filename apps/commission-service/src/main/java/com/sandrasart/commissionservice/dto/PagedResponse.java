package com.sandrasart.commissionservice.dto;

import java.util.List;

// Generic paginated response wrapper for list endpoints (same field names as artwork-service)
public class PagedResponse<T> {

    private List<T> items;
    private int page;
    private int size;
    private long totalItems;
    private int totalPages;

    // Constructs a paged response from items and pagination metadata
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
