package com.cognitivecare.dto;

public record AiHealthResponse(
        String status,
        String service,
        String version,
        String environment
) {
}