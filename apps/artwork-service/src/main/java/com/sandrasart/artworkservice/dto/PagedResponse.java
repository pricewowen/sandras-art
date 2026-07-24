package com.sandrasart.artworkservice.dto;

import java.util.List;

// Generic paginated wrapper returned by artwork list endpoints.
// Service builds this after a Spring Data Page query finishes.
public class PagedResponse<T> {

    // Current page of domain objects, often Artwork rows with images attached.
    private List<T> items;
    // Zero-based page index requested by the client.
    private int page;
    // Page size requested by the client.
    private int size;
    // Total matching rows across all pages.
    private long totalItems;
    // Derived page count from totalItems and size.
    private int totalPages;

    // Computes totalPages from totalItems and size. Zero size becomes zero pages.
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
