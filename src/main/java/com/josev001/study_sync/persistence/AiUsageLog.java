package com.josev001.study_sync.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "ai_usage_logs")
public class AiUsageLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "usage_date", nullable = false)
    private LocalDate usageDate;

    @Column(nullable = false, length = 128)
    private String model;

    @Column(name = "prompt_tokens", nullable = false)
    private int promptTokens;

    @Column(name = "candidates_tokens", nullable = false)
    private int candidatesTokens;

    @Column(name = "total_tokens", nullable = false)
    private int totalTokens;

    protected AiUsageLog() {
    }

    public AiUsageLog(
            Instant createdAt,
            LocalDate usageDate,
            String model,
            int promptTokens,
            int candidatesTokens,
            int totalTokens
    ) {
        this.createdAt = createdAt;
        this.usageDate = usageDate;
        this.model = model;
        this.promptTokens = promptTokens;
        this.candidatesTokens = candidatesTokens;
        this.totalTokens = totalTokens;
    }

    public Long getId() {
        return id;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public LocalDate getUsageDate() {
        return usageDate;
    }

    public String getModel() {
        return model;
    }

    public int getPromptTokens() {
        return promptTokens;
    }

    public int getCandidatesTokens() {
        return candidatesTokens;
    }

    public int getTotalTokens() {
        return totalTokens;
    }
}
