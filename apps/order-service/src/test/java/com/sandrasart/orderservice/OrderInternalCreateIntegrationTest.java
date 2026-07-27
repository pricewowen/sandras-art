package com.sandrasart.orderservice;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrderInternalCreateIntegrationTest {

    private static final String INTERNAL_SECRET = "test-internal-secret";

    @DynamicPropertySource
    static void datasourceProperties(DynamicPropertyRegistry registry) {
        PostgresTestSupport.registerDatasource(registry, "order_db");
    }

    @Autowired
    private MockMvc mockMvc;

    @Test
    void createInternal_rejectsMissingSecret() throws Exception {
        mockMvc.perform(post("/orders/internal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validBody(90001L)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createInternal_createsOrderWithSecret() throws Exception {
        long artworkId = 91001L + System.currentTimeMillis() % 100000;
        mockMvc.perform(post("/orders/internal")
                        .header("X-Internal-Secret", INTERNAL_SECRET)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validBody(artworkId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.artworkId").value((int) artworkId))
                .andExpect(jsonPath("$.data.email").value("buyer@example.com"));
    }

    @Test
    void adminList_requiresAuth() throws Exception {
        mockMvc.perform(get("/orders"))
                .andExpect(status().isUnauthorized());
    }

    private static String validBody(long artworkId) {
        return """
                {
                  "firstName": "Casey",
                  "lastName": "Buyer",
                  "email": "buyer@example.com",
                  "phone": "(555) 123-4567",
                  "fulfillmentMethod": "pickup",
                  "artworkId": %d,
                  "artworkTitle": "Test Piece",
                  "totalAmount": 120.00
                }
                """.formatted(artworkId);
    }
}
