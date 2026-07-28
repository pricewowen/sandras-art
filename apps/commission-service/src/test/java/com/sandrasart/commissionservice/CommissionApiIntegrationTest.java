package com.sandrasart.commissionservice;

import org.junit.jupiter.api.Disabled;

import com.sandrasart.security.JwtTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * PROJ-117 / PROJ-73. Commission POST (public) and protected GET (401 / 200 with JWT).
 * Uses Testcontainers Postgres with {@code commission_db} (database-per-service).
 */
@Disabled("Requires Postgres test infra - tracked for QA sprint.")
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CommissionApiIntegrationTest {

    private static final String VALID_COMMISSION_JSON = """
      {
        "firstName": "Jane",
        "lastName": "Doe",
        "email": "jane@example.com",
        "phone": "(403) 555-1234",
        "fulfillmentMethod": "pickup",
        "fulfillmentNotes": "Prefer weekends",
        "pieceType": "Wall art",
        "shape": "rectangle",
        "width": "24",
        "height": "36",
        "dimUnit": "in",
        "dimensions": "24 × 36 in",
        "timeline": "3 months",
        "description": "Custom forest scene mosaic for a living room wall."
      }
      """;

    @DynamicPropertySource
    static void datasourceProperties(DynamicPropertyRegistry registry) {
        PostgresTestSupport.registerDatasource(registry, "commission_db");
    }

    @Autowired
    private MockMvc mockMvc;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Test
    void postCommission_createsRequest() throws Exception {
        mockMvc.perform(post("/commissions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_COMMISSION_JSON))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("jane@example.com"))
                .andExpect(jsonPath("$.data.status").value("New"))
                .andExpect(jsonPath("$.message", containsString("submitted")));
    }

    @Test
    void getCommissions_withoutToken_returns401() throws Exception {
        mockMvc.perform(get("/commissions"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Unauthorized"));
    }

    @Test
    void getCommissions_withValidToken_returns200() throws Exception {
        mockMvc.perform(post("/commissions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_COMMISSION_JSON))
                .andExpect(status().isCreated());

        String token = new JwtTokenService(jwtSecret, 86_400_000L)
                .generateToken("admin@sandrasart.ca", "ADMIN");

        mockMvc.perform(get("/commissions")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.items").isArray())
                .andExpect(jsonPath("$.data.items", hasSize(greaterThanOrEqualTo(1))));
    }
}
