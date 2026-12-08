package com.josev001.study_sync.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

        // Cliente HTTP configurado para realizar requisições ao Clockify.
        @Bean
        public RestClient clockifyRestClient(ClockifyProperties properties) {
                return RestClient.builder()
                                .baseUrl(properties.getBaseUrl())
                                .build();
        }

        // Cliente HTTP configurado para realizar requisições ao Notion.
        @Bean
        public RestClient notionRestClient(NotionProperties properties) {
                return RestClient.builder()
                                .baseUrl(properties.getBaseUrl())
                                .defaultHeader(
                                                "Notion-Version",
                                                "2026-03-11")
                                .build();
        }

        // Cliente HTTP configurado para chamadas sob demanda à API do Gemini.
        @Bean
        public RestClient geminiRestClient(GeminiProperties properties) {
                return RestClient.builder()
                                .baseUrl(properties.getBaseUrl())
                                .build();
        }
}
