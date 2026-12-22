package com.cognitivecare.service;

import com.cognitivecare.dto.AiHealthResponse;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class AiIntegrationService {

    private final RestClient aiServiceRestClient;

    public AiIntegrationService(
            @Qualifier("aiServiceRestClient")
            RestClient aiServiceRestClient) {

        this.aiServiceRestClient = aiServiceRestClient;
    }

    public AiHealthResponse getAiHealth() {

        return aiServiceRestClient
                .get()
                .uri("/health")
                .retrieve()
                .body(AiHealthResponse.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> getRecommendations(Map<String, Object> payload) {
        return aiServiceRestClient
                .post()
                .uri("/api/v1/recommendations")
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(Map.class);
    }
}