package com.josev001.study_sync.service;

import com.josev001.study_sync.config.GeminiProperties;
import com.josev001.study_sync.dto.CoachChatRequest;
import com.josev001.study_sync.dto.CoachChatResponse;
import com.josev001.study_sync.dto.CoachMessageDto;
import com.josev001.study_sync.persistence.AiUsageLog;
import com.josev001.study_sync.persistence.AiUsageLogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@ExtendWith(MockitoExtension.class)
class GeminiStudyCoachServiceTest {

    private static final ZoneId APP_ZONE = ZoneId.of("America/Sao_Paulo");

    @Mock
    private StudyContextService studyContextService;

    @Mock
    private AiUsageLogRepository aiUsageLogRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void sendsSnapshotInSystemInstructionBoundsHistoryAndPersistsTokenUsage() {
        Clock clock = Clock.fixed(Instant.parse("2026-12-10T23:00:00Z"), APP_ZONE);
        GeminiProperties properties = new GeminiProperties();
        properties.setBaseUrl("https://generativelanguage.googleapis.com");
        properties.setApiKey("test-gemini-key");
        properties.setModel("gemini-2.5-flash");

        when(studyContextService.buildCompactSnapshotJson())
                .thenReturn("{\"weeklyGoal\":{\"studiedHours\":4.0,\"weeklyGoalHours\":10.0}}");

        RestClient.Builder builder = RestClient.builder().baseUrl(properties.getBaseUrl());
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        AtomicReference<String> capturedBody = new AtomicReference<>();

        String geminiResponse = """
                {
                  "candidates": [
                    {
                      "content": {
                        "role": "model",
                        "parts": [
                          { "text": "Voce cumpriu 40% da meta (4h de 10h). Faltam 6h nos proximos 4 dias." }
                        ]
                      }
                    }
                  ],
                  "usageMetadata": {
                    "promptTokenCount": 312,
                    "candidatesTokenCount": 48,
                    "totalTokenCount": 360
                  }
                }
                """;

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "test-gemini-key"))
                .andExpect(request -> capturedBody.set(request.getBody().toString()))
                .andRespond(withSuccess(geminiResponse, MediaType.APPLICATION_JSON));

        // 10 exchanges (20 messages) -> service must keep only the last 8 exchanges (16 messages) + current prompt = 17
        List<CoachMessageDto> longHistory = new ArrayList<>();
        for (int i = 1; i <= 10; i++) {
            longHistory.add(new CoachMessageDto("user", "pergunta-" + i));
            longHistory.add(new CoachMessageDto("assistant", "resposta-" + i));
        }

        GeminiStudyCoachService service = new GeminiStudyCoachService(
                builder.build(),
                properties,
                studyContextService,
                aiUsageLogRepository,
                objectMapper,
                clock
        );

        CoachChatResponse response = service.chat(new CoachChatRequest("Como estou na meta?", longHistory));

        assertThat(response.reply()).isEqualTo("Voce cumpriu 40% da meta (4h de 10h). Faltam 6h nos proximos 4 dias.");
        assertThat(response.model()).isEqualTo("gemini-2.5-flash");
        assertThat(response.promptTokenCount()).isEqualTo(312);
        assertThat(response.candidatesTokenCount()).isEqualTo(48);
        assertThat(response.totalTokenCount()).isEqualTo(360);
        assertThat(response.generatedAt()).isEqualTo(Instant.parse("2026-12-10T23:00:00Z"));

        JsonNode sentJson = objectMapper.readTree(capturedBody.get());
        String systemText = sentJson.path("systemInstruction").path("parts").get(0).path("text").asString();
        assertThat(systemText).contains("SNAPSHOT_ATUAL_ESTUDOS_JSON:");
        assertThat(systemText).contains("\"weeklyGoalHours\":10.0");

        JsonNode contents = sentJson.path("contents");
        assertThat(contents).hasSize(17);
        assertThat(contents.get(0).path("parts").get(0).path("text").asString()).isEqualTo("pergunta-3");
        assertThat(contents.get(1).path("role").asString()).isEqualTo("model");
        assertThat(contents.get(16).path("role").asString()).isEqualTo("user");
        assertThat(contents.get(16).path("parts").get(0).path("text").asString()).isEqualTo("Como estou na meta?");

        ArgumentCaptor<AiUsageLog> logCaptor = ArgumentCaptor.forClass(AiUsageLog.class);
        verify(aiUsageLogRepository).save(logCaptor.capture());
        AiUsageLog savedLog = logCaptor.getValue();
        assertThat(savedLog.getModel()).isEqualTo("gemini-2.5-flash");
        assertThat(savedLog.getPromptTokens()).isEqualTo(312);
        assertThat(savedLog.getCandidatesTokens()).isEqualTo(48);
        assertThat(savedLog.getTotalTokens()).isEqualTo(360);
        assertThat(savedLog.getUsageDate()).isEqualTo(LocalDate.of(2026, 12, 10));

        server.verify();
    }

    @Test
    void rejectsRequestWhenApiKeyIsMissingWithoutCallingGemini() {
        GeminiProperties properties = new GeminiProperties();
        properties.setApiKey("   ");
        RestClient client = RestClient.builder().baseUrl("https://generativelanguage.googleapis.com").build();

        GeminiStudyCoachService service = new GeminiStudyCoachService(
                client,
                properties,
                studyContextService,
                aiUsageLogRepository,
                objectMapper
        );

        assertThatThrownBy(() -> service.chat(new CoachChatRequest("Resumo?", List.of())))
                .isInstanceOf(GeminiStudyCoachService.GeminiConfigurationException.class)
                .hasMessageContaining("GEMINI_API_KEY");

        verifyNoInteractions(studyContextService, aiUsageLogRepository);
    }

    @Test
    void propagatesFailureAndDoesNotPersistUsageWhenGeminiReturnsHttpError() {
        GeminiProperties properties = new GeminiProperties();
        properties.setBaseUrl("https://generativelanguage.googleapis.com");
        properties.setApiKey("test-key");
        properties.setModel("gemini-3.1-flash-lite");

        when(studyContextService.buildCompactSnapshotJson()).thenReturn("{}");

        RestClient.Builder builder = RestClient.builder().baseUrl(properties.getBaseUrl());
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent"))
                .andRespond(withServerError());

        GeminiStudyCoachService service = new GeminiStudyCoachService(
                builder.build(),
                properties,
                studyContextService,
                aiUsageLogRepository,
                objectMapper
        );

        assertThatThrownBy(() -> service.chat(new CoachChatRequest("Resumo?", List.of())))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("HTTP 500");

        verifyNoInteractions(aiUsageLogRepository);
        server.verify();
    }
}
