package com.josev001.study_sync.dto;

import jakarta.validation.constraints.Size;

public record CoachMessageDto(
        String role,
        @Size(max = 4000) String text
) {
}
