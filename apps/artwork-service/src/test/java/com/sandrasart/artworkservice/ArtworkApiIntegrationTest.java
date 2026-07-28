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
}
