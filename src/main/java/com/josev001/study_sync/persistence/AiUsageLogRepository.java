package com.josev001.study_sync.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AiUsageLogRepository extends JpaRepository<AiUsageLog, Long> {

    List<AiUsageLog> findTop20ByOrderByCreatedAtDesc();

    List<AiUsageLog> findByUsageDateOrderByCreatedAtDesc(LocalDate usageDate);
}
