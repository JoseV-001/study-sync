package com.josev001.study_sync.dto;

import java.time.Instant;

public record CoachChatResponse(
        String reply,
        String model,
        int promptTokenCount,
        int candidatesTokenCount,
        int totalTokenCount,
        Instant generatedAt
) {
}
