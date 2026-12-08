package com.josev001.study_sync.service;

import com.josev001.study_sync.config.GeminiProperties;
import com.josev001.study_sync.dto.CoachChatRequest;
import com.josev001.study_sync.dto.CoachChatResponse;
import com.josev001.study_sync.dto.CoachMessageDto;
import com.josev001.study_sync.dto.CoachStatusDto;
import com.josev001.study_sync.persistence.AiUsageLog;
import com.josev001.study_sync.persistence.AiUsageLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class GeminiStudyCoachService {

    private static final Logger logger = LoggerFactory.getLogger(GeminiStudyCoachService.class);
    private static final int MAX_HISTORY_EXCHANGES = 8;
    private static final int MAX_HISTORY_MESSAGES = MAX_HISTORY_EXCHANGES * 2;
    private static final String DEFAULT_MODEL = "gemini-2.5-flash";

    private final RestClient geminiRestClient;
    private final GeminiProperties geminiProperties;
    private final StudyContextService studyContextService;
    private final AiUsageLogRepository aiUsageLogRepository;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    @Autowired
    public GeminiStudyCoachService(
            @Qualifier("geminiRestClient") RestClient geminiRestClient,
            GeminiProperties geminiProperties,
            StudyContextService studyContextService,
            AiUsageLogRepository aiUsageLogRepository,
            ObjectMapper objectMapper
    ) {
        this(
                geminiRestClient,
                geminiProperties,
                studyContextService,
                aiUsageLogRepository,
                objectMapper,
                Clock.system(StudyContextService.APP_ZONE)
        );
    }

    GeminiStudyCoachService(
            RestClient geminiRestClient,
            GeminiProperties geminiProperties,
            StudyContextService studyContextService,
            AiUsageLogRepository aiUsageLogRepository,
            ObjectMapper objectMapper,
            Clock clock
    ) {
        this.geminiRestClient = geminiRestClient;
        this.geminiProperties = geminiProperties;
        this.studyContextService = studyContextService;
        this.aiUsageLogRepository = aiUsageLogRepository;
        this.objectMapper = objectMapper;
        this.clock = clock;
    }

    public CoachStatusDto getStatus() {
        return new CoachStatusDto(hasText(geminiProperties.getApiKey()), resolveModel());
    }

    public CoachChatResponse chat(CoachChatRequest request) {
        String apiKey = geminiProperties.getApiKey();
        if (!hasText(apiKey)) {
            throw new GeminiConfigurationException(
                    "Chave API do Gemini nao configurada. Defina GEMINI_API_KEY no servidor para usar o Copiloto de Estudos."
            );
        }

        String model = resolveModel();
        String snapshotJson = studyContextService.buildCompactSnapshotJson();
        String systemPrompt = buildSystemInstruction(snapshotJson);

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("systemInstruction", Map.of(
                "parts", List.of(Map.of("text", systemPrompt))
        ));
        payload.put("contents", buildContents(request.message(), request.history()));
        payload.put("generationConfig", Map.of(
                "temperature", 0.35
        ));

        String rawResponse;
        try {
            rawResponse = geminiRestClient.post()
                    .uri("/v1beta/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(String.class);
        } catch (RestClientResponseException exception) {
            logger.error(
                    "Erro HTTP {} ao consultar Gemini (model={}): {}",
                    exception.getStatusCode().value(),
                    model,
                    exception.getResponseBodyAsString()
            );
            throw new IllegalStateException(
                    "Nao foi possivel obter resposta do Gemini (HTTP " + exception.getStatusCode().value() + ").",
                    exception
            );
        } catch (RestClientException exception) {
            logger.error("Falha de comunicacao ao consultar Gemini (model={}): {}", model, exception.getMessage());
            throw new IllegalStateException("Falha de comunicacao com a API do Gemini.", exception);
        }

        return parseAndPersistResponse(rawResponse, model);
    }

    CoachChatResponse parseAndPersistResponse(String rawResponse, String model) {
        if (!hasText(rawResponse)) {
            throw new IllegalStateException("A API do Gemini retornou uma resposta vazia.");
        }

        JsonNode root = objectMapper.readTree(rawResponse);
        String replyText = extractReplyText(root);
        if (!hasText(replyText)) {
            throw new IllegalStateException("A API do Gemini nao retornou texto valido na resposta.");
        }

        JsonNode usage = root.path("usageMetadata");
        int promptTokenCount = usage.path("promptTokenCount").asInt(0);
        int candidatesTokenCount = usage.path("candidatesTokenCount").asInt(0);
        int totalTokenCount = usage.path("totalTokenCount").asInt(0);
        if (totalTokenCount == 0 && (promptTokenCount > 0 || candidatesTokenCount > 0)) {
            totalTokenCount = promptTokenCount + candidatesTokenCount;
        }

        Instant now = Instant.now(clock);
        LocalDate usageDate = LocalDate.now(clock);

        logger.info(
                "Gemini coach usage - model={}, promptTokenCount={}, candidatesTokenCount={}, totalTokenCount={}",
                model,
                promptTokenCount,
                candidatesTokenCount,
                totalTokenCount
        );

        aiUsageLogRepository.save(new AiUsageLog(
                now,
                usageDate,
                model,
                promptTokenCount,
                candidatesTokenCount,
                totalTokenCount
        ));

        return new CoachChatResponse(
                replyText.trim(),
                model,
                promptTokenCount,
                candidatesTokenCount,
                totalTokenCount,
                now
        );
    }

    String buildSystemInstruction(String compactSnapshotJson) {
        return """
                Voce e o Copiloto de Estudos do Study Sync.
                Estilo obrigatorio: direto, analitico, pratico e sem enrolacao motivacional, elogios genericos ou frases de efeito.
                Regras estritas de veracidade:
                1. Responda exclusivamente com base no snapshot JSON real do usuario fornecido abaixo.
                2. Nunca invente horas, datas, materias, metas, livros ou sincronizacoes que nao estejam no snapshot. Se um dado estiver ausente ou zerado, diga isso explicitamente.
                3. Use numeros exatos do snapshot (horas estudadas, meta semanal, percentual, horas restantes, dias restantes, distribuicao por materia/projeto/tag e historico semanal).
                4. Ao analisar o ritmo, aponte materias negligenciadas ou sobrecarga em um unico tema, identifique quedas ou consistencia no historico e redistribua as horas restantes nos dias que faltam para fechar a semana.
                5. Quando o usuario pedir perguntas de revisao, gere perguntas objetivas e curtas focadas nas materias e projetos efetivamente estudados no snapshot (sem responder por ele, a menos que peca gabarito).
                6. Responda em portugues do Brasil, com listas objetivas e blocos curtos.

                SNAPSHOT_ATUAL_ESTUDOS_JSON:
                """ + compactSnapshotJson;
    }

    List<Map<String, Object>> buildContents(String currentMessage, List<CoachMessageDto> history) {
        List<CoachMessageDto> normalizedHistory = new ArrayList<>();
        if (history != null) {
            for (CoachMessageDto item : history) {
                if (item != null && hasText(item.text())) {
                    normalizedHistory.add(item);
                }
            }
        }

        int startIndex = Math.max(0, normalizedHistory.size() - MAX_HISTORY_MESSAGES);
        List<CoachMessageDto> boundedHistory = normalizedHistory.subList(startIndex, normalizedHistory.size());

        List<Map<String, Object>> contents = new ArrayList<>();
        for (CoachMessageDto item : boundedHistory) {
            contents.add(Map.of(
                    "role", normalizeRole(item.role()),
                    "parts", List.of(Map.of("text", item.text().trim()))
            ));
        }

        contents.add(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", currentMessage.trim()))
        ));
        return contents;
    }

    private String extractReplyText(JsonNode root) {
        JsonNode candidates = root.path("candidates");
        if (!candidates.isArray() || candidates.isEmpty()) {
            return "";
        }
        JsonNode parts = candidates.get(0).path("content").path("parts");
        if (!parts.isArray()) {
            return "";
        }
        StringBuilder builder = new StringBuilder();
        for (JsonNode part : parts) {
            String text = part.path("text").asString("");
            if (!text.isEmpty()) {
                if (!builder.isEmpty()) {
                    builder.append('\n');
                }
                builder.append(text);
            }
        }
        return builder.toString();
    }

    private String normalizeRole(String role) {
        if (!hasText(role)) {
            return "user";
        }
        String normalized = role.trim().toLowerCase(Locale.ROOT);
        if ("model".equals(normalized) || "assistant".equals(normalized) || "bot".equals(normalized)) {
            return "model";
        }
        return "user";
    }

    private String resolveModel() {
        String configured = geminiProperties.getModel();
        return hasText(configured) ? configured.trim() : DEFAULT_MODEL;
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    public static class GeminiConfigurationException extends IllegalStateException {
        public GeminiConfigurationException(String message) {
            super(message);
        }
    }
}
