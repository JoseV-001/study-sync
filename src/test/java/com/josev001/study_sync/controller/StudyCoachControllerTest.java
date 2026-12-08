package com.josev001.study_sync.controller;

import com.josev001.study_sync.dto.CoachChatResponse;
import com.josev001.study_sync.dto.CoachStatusDto;
import com.josev001.study_sync.service.GeminiStudyCoachService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class StudyCoachControllerTest {

    @Mock
    private GeminiStudyCoachService coachService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new StudyCoachController(coachService)).build();
    }

    @Test
    void returnsCoachStatus() throws Exception {
        when(coachService.getStatus()).thenReturn(new CoachStatusDto(true, "gemini-2.5-flash"));

        mockMvc.perform(get("/api/v1/coach/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.configured").value(true))
                .andExpect(jsonPath("$.model").value("gemini-2.5-flash"));
    }

    @Test
    void returnsChatResponseWithTokenMetadata() throws Exception {
        when(coachService.chat(any())).thenReturn(new CoachChatResponse(
                "Voce esta em 60% da meta.",
                "gemini-2.5-flash",
                210,
                35,
                245,
                Instant.parse("2026-12-10T20:00:00Z")
        ));

        mockMvc.perform(post("/api/v1/coach/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Como estou na meta?\",\"history\":[]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").value("Voce esta em 60% da meta."))
                .andExpect(jsonPath("$.model").value("gemini-2.5-flash"))
                .andExpect(jsonPath("$.promptTokenCount").value(210))
                .andExpect(jsonPath("$.candidatesTokenCount").value(35))
                .andExpect(jsonPath("$.totalTokenCount").value(245));
    }

    @Test
    void returns503WhenGeminiApiKeyIsNotConfigured() throws Exception {
        when(coachService.chat(any()))
                .thenThrow(new GeminiStudyCoachService.GeminiConfigurationException("GEMINI_API_KEY ausente"));

        mockMvc.perform(post("/api/v1/coach/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Como estou na meta?\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value("GEMINI_API_KEY ausente"));
    }
}
