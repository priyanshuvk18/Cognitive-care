package com.cognitivecare.controller;

import com.cognitivecare.dto.AiHealthResponse;
import com.cognitivecare.service.AiIntegrationService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiHealthControllerTest {

    private AiIntegrationService aiService;
    private AiHealthController controller;

    @BeforeEach
    void setUp() {
        aiService = mock(AiIntegrationService.class);
        controller = new AiHealthController(aiService);
    }

    @Test
    void shouldReturn200WhenAiServiceIsUp() {
        when(aiService.getAiHealth()).thenReturn(
            new AiHealthResponse(
                "UP",
                "Cognitive Care AI Service",
                "1.0.0",
                "development"
            )
        );

        ResponseEntity<AiHealthResponse> response =
            controller.getAiHealth();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("UP", response.getBody().status());
        verify(aiService).getAiHealth();
    }

    @Test
    void shouldReturn503WhenAiServiceIsUnavailable() {
        when(aiService.getAiHealth()).thenThrow(
            new ResourceAccessException("Connection refused")
        );

        assertDown(controller.getAiHealth());
    }

    @Test
    void shouldReturn503WhenAiServiceTimesOut() {
        when(aiService.getAiHealth()).thenThrow(
            new ResourceAccessException("Read timed out")
        );

        assertDown(controller.getAiHealth());
    }

    @Test
    void shouldReturn503WhenAiServiceReturnsNull() {
        when(aiService.getAiHealth()).thenReturn(null);

        assertDown(controller.getAiHealth());
    }

    @Test
    void shouldReturn503WhenAiServiceReportsDown() {
        when(aiService.getAiHealth()).thenReturn(
            new AiHealthResponse(
                "DOWN",
                "Cognitive Care AI Service",
                null,
                null
            )
        );

        assertDown(controller.getAiHealth());
    }

    @Test
    void shouldReturn503WhenRestClientFails() {
        when(aiService.getAiHealth()).thenThrow(
            new RestClientException("AI service error")
        );

        assertDown(controller.getAiHealth());
    }

    @Test
    void shouldReturn503WhenStatusIsNull() {
        when(aiService.getAiHealth()).thenReturn(
            new AiHealthResponse(
                null,
                "Cognitive Care AI Service",
                null,
                null
            )
        );

        assertDown(controller.getAiHealth());
    }

    private void assertDown(
        ResponseEntity<AiHealthResponse> response
    ) {
        assertEquals(
            HttpStatus.SERVICE_UNAVAILABLE,
            response.getStatusCode()
        );

        assertNotNull(response.getBody());
        assertEquals("DOWN", response.getBody().status());
    }
}
