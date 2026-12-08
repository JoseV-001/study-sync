package com.josev001.study_sync.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record StudyContextSnapshotDto(
        PeriodSnapshot period,
        WeeklyGoalSnapshot weeklyGoal,
        List<SubjectGoalSnapshot> subjectGoals,
        DistributionSnapshot distribution,
        HistorySnapshot history,
        SyncStatusSnapshot syncStatus
) {

    public record PeriodSnapshot(
            String timezone,
            LocalDate currentDate,
            String dayOfWeek,
            LocalDate weekStart,
            LocalDate weekEnd,
            long daysRemainingAfterToday,
            long daysLeftIncludingToday
    ) {
    }

    public record WeeklyGoalSnapshot(
            double studiedHours,
            long studiedMinutes,
            double weeklyGoalHours,
            int weeklyGoalMinutes,
            int completionPercentage,
            double remainingHours,
            long remainingMinutes,
            int dailyGoalMinutes,
            long todayStudiedMinutes,
            boolean goalReached
    ) {
    }

    public record SubjectGoalSnapshot(
            String subject,
            double weeklyGoalHours,
            double studiedHours,
            int completionPercentage,
            boolean goalReached
    ) {
    }

    public record DistributionSnapshot(
            LocalDate currentWeekStart,
            LocalDate last4WeeksStart,
            LocalDate windowEnd,
            List<BreakdownItem> bySubject,
            List<BreakdownItem> byProject,
            List<BreakdownItem> byTag
    ) {
    }

    public record BreakdownItem(
            String name,
            double currentWeekHours,
            double last4WeeksHours,
            int shareLast4WeeksPct
    ) {
    }

    public record HistorySnapshot(
            double avgWeeklyHoursLast4Weeks,
            String trendSummary,
            String topSubjectLast4Weeks,
            int topSubjectShareLast4WeeksPct,
            List<SyncedWeekSnapshot> syncedWeeks
    ) {
    }

    public record SyncedWeekSnapshot(
            LocalDate weekStart,
            LocalDate weekEnd,
            double hours,
            String notionTime,
            Instant syncedAt
    ) {
    }

    public record SyncStatusSnapshot(
            boolean clockifyConfigured,
            boolean notionConfigured,
            LastSyncRunSnapshot lastSync
    ) {
    }

    public record LastSyncRunSnapshot(
            String status,
            LocalDate weekStart,
            String triggeredBy,
            Long totalMinutes,
            Instant createdAt,
            Instant finishedAt,
            String errorMessage
    ) {
    }
}
