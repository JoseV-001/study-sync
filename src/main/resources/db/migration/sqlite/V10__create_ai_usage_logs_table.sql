CREATE TABLE ai_usage_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TIMESTAMP NOT NULL,
    usage_date DATE NOT NULL,
    model TEXT NOT NULL,
    prompt_tokens INTEGER NOT NULL,
    candidates_tokens INTEGER NOT NULL,
    total_tokens INTEGER NOT NULL
);

CREATE INDEX idx_ai_usage_logs_usage_date ON ai_usage_logs (usage_date);
CREATE INDEX idx_ai_usage_logs_created_at ON ai_usage_logs (created_at);
