package com.cognitivecare.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.ResourceAccessException;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AiRecommendationServiceTest {

    private ProgressionService progression;
    private GameSessionService sessions;
    private AiIntegrationService aiClient;
    private AiRecommendationService service;

    @BeforeEach
    void setUp() {
        progression = mock(ProgressionService.class);
        sessions = mock(GameSessionService.class);
        aiClient = mock(AiIntegrationService.class);
        service = new AiRecommendationService(progression, sessions, aiClient);

        when(progression.getSummary(5L)).thenReturn(Map.of(
            "games", List.of(
                Map.of(
                    "gameCode", "rangoli-memory",
                    "gameTitle", "Rangoli Memory",
                    "dimension", "2D",
                    "cognitiveSkill", "VISUAL_MEMORY",
                    "currentLevel", 1,
                    "completedLevels", 0,
                    "totalLevels", 30
                )
            )
        ));
        when(sessions.history(5L)).thenReturn(List.of());
    }

    @Test
    void returnsAiServiceRecommendationsWhenAvailable() {
        when(aiClient.getRecommendations(any())).thenReturn(Map.of(
            "source", "AI_SERVICE",
            "has_sufficient_data", false,
            "recommended_difficulty", "BEGINNER"
        ));

        Map<String, Object> result = service.recommendForUser(5L);

        assertEquals("AI_SERVICE", result.get("source"));
        assertEquals(true, result.get("ai_service_available"));
        verify(progression).getSummary(5L);
        verify(sessions).history(5L);
    }

    @Test
    void fallsBackHonestlyWhenAiServiceIsUnavailable() {
        when(aiClient.getRecommendations(any()))
            .thenThrow(new ResourceAccessException("Connection refused"));

        Map<String, Object> result = service.recommendForUser(5L);

        assertEquals("BACKEND_RULE_FALLBACK", result.get("source"));
        assertEquals(false, result.get("ai_service_available"));
        assertEquals("BEGINNER", result.get("recommended_difficulty"));
        assertEquals(0, result.get("completed_sessions_analyzed"));
    }
}
