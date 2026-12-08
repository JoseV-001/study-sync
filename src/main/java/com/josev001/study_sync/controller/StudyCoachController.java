package com.josev001.study_sync.controller;

import com.josev001.study_sync.dto.ApiErrorDto;
import com.josev001.study_sync.dto.CoachChatRequest;
import com.josev001.study_sync.dto.CoachStatusDto;
import com.josev001.study_sync.service.GeminiStudyCoachService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/coach")
public class StudyCoachController {

    private final GeminiStudyCoachService coachService;

    public StudyCoachController(GeminiStudyCoachService coachService) {
        this.coachService = coachService;
    }

    @GetMapping("/status")
    public CoachStatusDto getStatus() {
        return coachService.getStatus();
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@Valid @RequestBody CoachChatRequest request) {
        try {
            return ResponseEntity.ok(coachService.chat(request));
        } catch (GeminiStudyCoachService.GeminiConfigurationException exception) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiErrorDto(exception.getMessage()));
        } catch (RuntimeException exception) {
            String message = exception.getMessage() != null && !exception.getMessage().isBlank()
                    ? exception.getMessage()
                    : "Nao foi possivel consultar o Copiloto de Estudos.";
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(new ApiErrorDto(message));
        }
    }
}
