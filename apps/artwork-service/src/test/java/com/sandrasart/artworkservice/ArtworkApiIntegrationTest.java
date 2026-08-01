package com.sandrasart.artworkservice;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.junit.jupiter.api.Disabled;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * PROJ-116 / PROJ-73. MockMvc integration tests for public artwork GET endpoints.
 * Uses {@code artwork_db} via Testcontainers (CI) or local docker compose Postgres.
 */
@Disabled("Requires Postgres test infra - tracked for QA sprint.")
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ArtworkApiIntegrationTest {

    @DynamicPropertySource
    static void datasourceProperties(DynamicPropertyRegistry registry) {
        PostgresTestSupport.registerDatasource(registry, "artwork_db");
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getArtworks_returnsPagedList() throws Exception {
        mockMvc.perform(get("/artworks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.items").isArray())
                .andExpect(jsonPath("$.data.items", hasSize(greaterThan(0))))
                .andExpect(jsonPath("$.data.totalItems", greaterThan(0)))
                .andExpect(jsonPath("$.data.items[0].title").isNotEmpty())
                .andExpect(jsonPath("$.data.items[0].id").isNumber());
    }

    @Test
    void getArtworkById_returnsDetail() throws Exception {
        MvcResult listResult = mockMvc.perform(get("/artworks").param("size", "1"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode firstItem = objectMapper.readTree(listResult.getResponse().getContentAsString())
                .path("data")
                .path("items")
                .get(0);
        long id = firstItem.path("id").asLong();
        String title = firstItem.path("title").asText();

        mockMvc.perform(get("/artworks/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value((int) id))
                .andExpect(jsonPath("$.data.title").value(title))
                .andExpect(jsonPath("$.data.images").isArray());
    }

    @Test
    void getArtworkById_returns404WhenMissing() throws Exception {
        mockMvc.perform(get("/artworks/99999"))
                .andExpect(status().isNotFound());
    }

    // Phase 1 catalog server pagination: browse filter + sort smoke test.
    @Test
    void getArtworks_shopCategoryFilterSortsByPriceAscending() throws Exception {
        MvcResult result = mockMvc.perform(get("/artworks")
                        .param("listing", "shop")
                        .param("category", "wall-art")
                        .param("sort", "price-asc")
                        .param("size", "50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isArray())
                .andReturn();

        JsonNode items = objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("items");
        org.assertj.core.api.Assertions.assertThat(items.size()).isGreaterThan(0);

        // Shop pages sort available-before-sold first, then price ascending within each group.
        double previousPrice = -1;
        String previousStatus = null;
        for (JsonNode item : items) {
            org.assertj.core.api.Assertions.assertThat(item.path("listingType").asText())
                    .isEqualToIgnoringCase("shop");
            org.assertj.core.api.Assertions.assertThat(item.path("category").asText())
                    .isEqualToIgnoringCase("wall-art");
            String status = item.path("shopStatus").asText();
            double price = item.path("price").asDouble();
            if (!status.equals(previousStatus)) {
                previousPrice = -1;
                previousStatus = status;
            }
            org.assertj.core.api.Assertions.assertThat(price).isGreaterThanOrEqualTo(previousPrice);
            previousPrice = price;
        }
    }

    // Rectangle rotation and circle diameter size filters, ported from matchArtwork.ts.
    @Test
    void getArtworks_circleDiameterFilterExcludesLargerPieces() throws Exception {
        MvcResult result = mockMvc.perform(get("/artworks")
                        .param("shape", "circle")
                        .param("d", "30")
                        .param("unit", "in")
                        .param("size", "50"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode items = objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("items");

        java.util.List<Double> diameters = new java.util.ArrayList<>();
        for (JsonNode item : items) {
            org.assertj.core.api.Assertions.assertThat(item.path("shape").asText())
                    .isEqualToIgnoringCase("circle");
            double diameter = item.path("diameter").asDouble();
            org.assertj.core.api.Assertions.assertThat(diameter).isLessThanOrEqualTo(30.01);
            diameters.add(diameter);
        }
        // Seeded catalog has round pieces both under and over the 30 in cutoff (V23 seed).
        org.assertj.core.api.Assertions.assertThat(diameters).anyMatch(d -> d <= 25);
    }

    // Facets: bounds ignore non-listing filters, counts and totalMatches reflect the active filter set.
    @Test
    void getFacets_shopListing_returnsBoundsAndCounts() throws Exception {
        MvcResult result = mockMvc.perform(get("/artworks/facets")
                        .param("listing", "shop"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalMatches", greaterThan(0)))
                .andExpect(jsonPath("$.data.priceMin").isNotEmpty())
                .andExpect(jsonPath("$.data.priceMax").isNotEmpty())
                .andExpect(jsonPath("$.data.categoryCounts").isNotEmpty())
                .andExpect(jsonPath("$.data.statusCounts").isNotEmpty())
                .andReturn();

        JsonNode data = objectMapper.readTree(result.getResponse().getContentAsString()).path("data");
        org.assertj.core.api.Assertions.assertThat(data.path("priceMin").asDouble())
                .isLessThanOrEqualTo(data.path("priceMax").asDouble());
        org.assertj.core.api.Assertions.assertThat(data.path("statusCounts").has("available")).isTrue();
    }

    // Header/browse free-text search across public catalog fields (title through dates).
    @Test
    void search_matchesFreeTextAcrossFields() throws Exception {
        mockMvc.perform(get("/artworks/search")
                        .param("q", "walnut")
                        .param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data", hasSize(greaterThan(0))))
                .andExpect(jsonPath("$.data", hasSize(lessThanOrEqualTo(5))));
    }

    // Size queries must hit dimensions / width / height, not only title and medium.
    @Test
    void search_matchesDimensionTokens() throws Exception {
        mockMvc.perform(get("/artworks/search")
                        .param("q", "24")
                        .param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data", hasSize(greaterThan(0))));

        mockMvc.perform(get("/artworks/search")
                        .param("q", "24 x 8")
                        .param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());
    }

    // Status and listing tokens must hit shopStatus / listingType, not only title copy.
    @Test
    void search_matchesStatusAndListingTokens() throws Exception {
        mockMvc.perform(get("/artworks/search")
                        .param("q", "sold")
                        .param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data", hasSize(greaterThan(0))));

        mockMvc.perform(get("/artworks/search")
                        .param("q", "shop")
                        .param("limit", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data", hasSize(greaterThan(0))));
    }
}
