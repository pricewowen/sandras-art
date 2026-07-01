@SpringBootTest
@AutoConfigureMockMvc
class ArtworkControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void getAllArtworks_returns200_andArray() throws Exception {
        mockMvc.perform(get("/api/v1/artworks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isArray());
    }
}
