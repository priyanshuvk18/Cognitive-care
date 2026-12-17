
package com.cognitivecare.controller;

import com.cognitivecare.dto.AiHealthResponse;
import com.cognitivecare.service.AiIntegrationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;

@RestController
@RequestMapping("/api/v1/ai")
public class AiHealthController {

    private final AiIntegrationService aiIntegrationService;

    public AiHealthController(
            AiIntegrationService aiIntegrationService) {

        this.aiIntegrationService = aiIntegrationService;
    }

    @GetMapping("/health")
    public ResponseEntity<AiHealthResponse> getAiHealth() {

        try {
            AiHealthResponse response =
                    aiIntegrationService.getAiHealth();

            if (response != null &&
                    "UP".equalsIgnoreCase(response.status())) {
                return ResponseEntity.ok(response);
            }

        } catch (RestClientException ex) {
            // AI service is currently unavailable.
        }

        return ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(new AiHealthResponse(
                        "DOWN",
                        "Cognitive Care AI Service",
                        null,
                        null
                ));
    }
}
