package com.cognitivecare.service;

import com.cognitivecare.dto.AiHealthResponse;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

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
}