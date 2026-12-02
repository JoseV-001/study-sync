package com.josev001.study_sync.client;

import com.josev001.study_sync.dto.NotionQueryResponseDto;
import com.josev001.study_sync.service.IntegrationSettingsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Component
public class NotionClient {

        private static final Logger logger = LoggerFactory.getLogger(NotionClient.class);

        private final RestClient restClient;
        private final IntegrationSettingsService settingsService;

        public NotionClient(
                        @Qualifier("notionRestClient") RestClient restClient,
                        IntegrationSettingsService settingsService) {
                this.restClient = restClient;
                this.settingsService = settingsService;
        }

        // Busca os registros existentes no Planejamento Semanal.
        public String queryWeeklyPlanning() {
                String dataSourceId = getDataSourceId();
                try {
                        return restClient.post()
                                        .uri("/data_sources/" + dataSourceId + "/query")
                                        .header("Authorization", "Bearer " + getApiKey())
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .body(Map.of())
                                        .retrieve()
                                        .body(String.class);
                } catch (RestClientResponseException exception) {
                        logger.error(
                                        "Erro HTTP {} ao consultar data source {} no Notion: {}",
                                        exception.getStatusCode().value(),
                                        dataSourceId,
                                        exception.getResponseBodyAsString());
                        throw exception;
                } catch (RestClientException exception) {
                        logger.error(
                                        "Falha de comunicacao ao consultar data source {} no Notion: {}",
                                        dataSourceId,
                                        exception.getMessage());
                        throw exception;
                }
        }

        // Busca no Planejamento Semanal o registro correspondente à data informada.
        public NotionQueryResponseDto queryWeeklyPlanning(LocalDate startOfWeek) {
                String dataSourceId = getDataSourceId();
                String dateProperty = settingsService.getNotionDateProperty();
                Map<String, Object> body = Map.of(
                                "filter", Map.of(
                                                "property", dateProperty,
                                                "date", Map.of(
                                                                "equals", startOfWeek.toString())));

                try {
                        return restClient.post()
                                        .uri("/data_sources/" + dataSourceId + "/query")
                                        .header("Authorization", "Bearer " + getApiKey())
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .body(body)
                                        .retrieve()
                                        .body(NotionQueryResponseDto.class);
                } catch (RestClientResponseException exception) {
                        logger.error(
                                        "Erro HTTP {} ao buscar semana {} (propriedade '{}') no Notion: {}",
                                        exception.getStatusCode().value(),
                                        startOfWeek,
                                        dateProperty,
                                        exception.getResponseBodyAsString());
                        throw exception;
                } catch (RestClientException exception) {
                        logger.error(
                                        "Falha de comunicacao ao buscar semana {} no Notion: {}",
                                        startOfWeek,
                                        exception.getMessage());
                        throw exception;
                }
        }

        // Atualiza o campo de horas estudadas de uma página semanal no Notion.
        public void updateStudyHours(String pageId, String studyTime) {
                String hoursProperty = settingsService.getNotionHoursProperty();
                Map<String, Object> body = Map.of(
                                "properties", Map.of(
                                                hoursProperty,
                                                Map.of(
                                                                "rich_text", List.of(
                                                                                Map.of(
                                                                                                "type", "text",
                                                                                                "text", Map.of(
                                                                                                                "content",
                                                                                                                studyTime))))));

                try {
                        restClient.patch()
                                        .uri("/pages/" + pageId)
                                        .header("Authorization", "Bearer " + getApiKey())
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .body(body)
                                        .retrieve()
                                        .toBodilessEntity();
                } catch (RestClientResponseException exception) {
                        logger.error(
                                        "Erro HTTP {} ao atualizar pagina {} ('{}' = {}) no Notion: {}",
                                        exception.getStatusCode().value(),
                                        pageId,
                                        hoursProperty,
                                        studyTime,
                                        exception.getResponseBodyAsString());
                        throw exception;
                } catch (RestClientException exception) {
                        logger.error(
                                        "Falha de comunicacao ao atualizar pagina {} no Notion: {}",
                                        pageId,
                                        exception.getMessage());
                        throw exception;
                }
        }

        private String getApiKey() {
                String apiKey = settingsService.getNotionApiKey();
                if (apiKey == null || apiKey.isBlank()) {
                        throw new IllegalStateException("Notion API key is not configured");
                }
                return apiKey;
        }

        private String getDataSourceId() {
                String dataSourceId = settingsService.getNotionDataSourceId();
                if (dataSourceId == null || dataSourceId.isBlank()) {
                        throw new IllegalStateException("Notion data source is not configured");
                }
                return dataSourceId;
        }
}
