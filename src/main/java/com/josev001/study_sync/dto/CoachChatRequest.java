package com.josev001.study_sync.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CoachChatRequest(
        @NotBlank(message = "Informe uma mensagem para o copiloto.")
        @Size(max = 2000, message = "A mensagem deve ter no maximo 2000 caracteres.")
        String message,
        @Valid
        List<CoachMessageDto> history
) {
}
