package com.cognitivecare.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public final class GameSessionDtos {

    private GameSessionDtos() {}

    public record StartRequest(
        @NotBlank @Size(max=80) String gameCode,
        @NotBlank @Pattern(regexp="EASY|MEDIUM|HARD")
        String difficulty
    ) {}

    public record CompleteRequest(
        @NotNull @Size(min=1,max=20)
        List<@NotNull @Min(0) @Max(8) Integer> answer,
        @Min(1) @Max(200)
        Integer attempts
    ) {
        public CompleteRequest(List<Integer> answer) {
            this(answer, null);
        }
    }

    public record ChallengeResponse(
        String sessionId,
        String gameCode,
        String difficulty,
        List<Integer> challenge,
        int previewSeconds
    ) {}

    public record ResultResponse(
        String sessionId,
        int score,
        double accuracy,
        int durationSeconds,
        int attempts,
        String status
    ) {}
}