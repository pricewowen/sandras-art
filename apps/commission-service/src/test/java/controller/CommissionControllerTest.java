package com.sandrasart.commissionservice.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CommissionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void createCommission_returns201() throws Exception {
        String body = """
        {
            "firstName": "Test",
            "lastName": "User",
            "email": "test@example.com",
            "phone": "403-555-1234",
            "city": "Calgary",
            "pieceType": "Coffee Table",
            "description": "Test commission"
        }
        """;

        mockMvc.perform(post("/api/v1/commissions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());
    }

    @Test
    void getCommissions_withoutToken_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/commissions"))
                .andExpect(status().isUnauthorized());
    }
}
