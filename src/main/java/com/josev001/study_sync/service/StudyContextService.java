package com.josev001.study_sync.service;

import com.josev001.study_sync.dto.IntegrationSettingsDto;
import com.josev001.study_sync.dto.StudyContextSnapshotDto;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.BreakdownItem;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.DistributionSnapshot;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.HistorySnapshot;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.LastSyncRunSnapshot;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.PeriodSnapshot;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.SubjectGoalSnapshot;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.SyncStatusSnapshot;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.SyncedWeekSnapshot;
import com.josev001.study_sync.dto.StudyContextSnapshotDto.WeeklyGoalSnapshot;
import com.josev001.study_sync.dto.StudyGoalProgressDto;
import com.josev001.study_sync.dto.SubjectGoalProgressDto;
import com.josev001.study_sync.persistence.StudyEntry;
import com.josev001.study_sync.persistence.SyncRun;
import com.josev001.study_sync.persistence.SyncRunRepository;
import com.josev001.study_sync.persistence.WeeklyStudy;
import com.josev001.study_sync.persistence.WeeklyStudyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class StudyContextService {

    public static final ZoneId APP_ZONE = ZoneId.of("America/Sao_Paulo");
    private static final int MAX_BREAKDOWN_ITEMS = 20;
    private static final int MAX_SYNCED_WEEKS = 8;

    private final StudyEntryService studyEntryService;
    private final StudyGoalService studyGoalService;
    private final SubjectGoalService subjectGoalService;
    private final WeeklyStudyRepository weeklyStudyRepository;
    private final SyncRunRepository syncRunRepository;
    private final IntegrationSettingsService integrationSettingsService;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    @Autowired
    public StudyContextService(
            StudyEntryService studyEntryService,
            StudyGoalService studyGoalService,
            SubjectGoalService subjectGoalService,
            WeeklyStudyRepository weeklyStudyRepository,
            SyncRunRepository syncRunRepository,
            IntegrationSettingsService integrationSettingsService,
            ObjectMapper objectMapper
    ) {
        this(
                studyEntryService,
                studyGoalService,
                subjectGoalService,
                weeklyStudyRepository,
                syncRunRepository,
                integrationSettingsService,
                objectMapper,
                Clock.system(APP_ZONE)
        );
    }

    StudyContextService(
            StudyEntryService studyEntryService,
            StudyGoalService studyGoalService,
            SubjectGoalService subjectGoalService,
            WeeklyStudyRepository weeklyStudyRepository,
            SyncRunRepository syncRunRepository,
            IntegrationSettingsService integrationSettingsService,
            ObjectMapper objectMapper,
            Clock clock
    ) {
        this.studyEntryService = studyEntryService;
        this.studyGoalService = studyGoalService;
        this.subjectGoalService = subjectGoalService;
        this.weeklyStudyRepository = weeklyStudyRepository;
        this.syncRunRepository = syncRunRepository;
        this.integrationSettingsService = integrationSettingsService;
        this.objectMapper = objectMapper;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public StudyContextSnapshotDto buildSnapshot() {
        LocalDate today = LocalDate.now(clock);
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);
        LocalDate last4WeeksStart = weekStart.minusWeeks(3);

        long daysRemainingAfterToday = Math.max(0L, ChronoUnit.DAYS.between(today, weekEnd));
        long daysLeftIncludingToday = daysRemainingAfterToday + 1L;

        PeriodSnapshot period = new PeriodSnapshot(
                APP_ZONE.getId(),
                today,
                dayOfWeekPtBr(today.getDayOfWeek()),
                weekStart,
                weekEnd,
                daysRemainingAfterToday,
                daysLeftIncludingToday
        );

        StudyGoalProgressDto goalProgress = studyGoalService.getProgress();
        long remainingMinutes = goalProgress.weeklyGoalMinutes() > 0
                ? Math.max(0L, goalProgress.weeklyGoalMinutes() - goalProgress.weekMinutes())
                : 0L;
        WeeklyGoalSnapshot weeklyGoal = new WeeklyGoalSnapshot(
                roundHours(goalProgress.weekMinutes()),
                goalProgress.weekMinutes(),
                roundHours(goalProgress.weeklyGoalMinutes()),
                goalProgress.weeklyGoalMinutes(),
                goalProgress.weeklyProgressPercentage(),
                roundHours(remainingMinutes),
                remainingMinutes,
                goalProgress.dailyGoalMinutes(),
                goalProgress.todayMinutes(),
                goalProgress.weeklyGoalReached()
        );

        List<SubjectGoalSnapshot> subjectGoals = subjectGoalService.getProgress().stream()
                .map(this::toSubjectGoalSnapshot)
                .toList();

        List<StudyEntry> entriesLast4Weeks = studyEntryService.getEntriesBetween(last4WeeksStart, weekEnd);
        DistributionSnapshot distribution = buildDistribution(
                entriesLast4Weeks,
                weekStart,
                weekEnd,
                last4WeeksStart
        );

        HistorySnapshot history = buildHistory(weekStart, weekEnd, distribution);
        SyncStatusSnapshot syncStatus = buildSyncStatus();

        return new StudyContextSnapshotDto(
                period,
                weeklyGoal,
                subjectGoals,
                distribution,
                history,
                syncStatus
        );
    }

    @Transactional(readOnly = true)
    public String buildCompactSnapshotJson() {
        return objectMapper.writeValueAsString(buildSnapshot());
    }

    private SubjectGoalSnapshot toSubjectGoalSnapshot(SubjectGoalProgressDto dto) {
        return new SubjectGoalSnapshot(
                dto.subject(),
                roundHours(dto.weeklyGoalMinutes()),
                roundHours(dto.studiedMinutes()),
                dto.progressPercentage(),
                dto.goalReached()
        );
    }

    private DistributionSnapshot buildDistribution(
            List<StudyEntry> entries,
            LocalDate currentWeekStart,
            LocalDate currentWeekEnd,
            LocalDate last4WeeksStart
    ) {
        Instant currentStart = currentWeekStart.atStartOfDay(APP_ZONE).toInstant();
        Instant currentEnd = currentWeekEnd.plusDays(1).atStartOfDay(APP_ZONE).toInstant();
        Instant windowStart = last4WeeksStart.atStartOfDay(APP_ZONE).toInstant();
        Instant windowEnd = currentEnd;

        Map<String, Long> subjectCurrentSeconds = new HashMap<>();
        Map<String, Long> subject4WeeksSeconds = new HashMap<>();
        Map<String, Long> projectCurrentSeconds = new HashMap<>();
        Map<String, Long> project4WeeksSeconds = new HashMap<>();
        Map<String, Long> tagCurrentSeconds = new HashMap<>();
        Map<String, Long> tag4WeeksSeconds = new HashMap<>();

        for (StudyEntry entry : entries) {
            long secs4Weeks = clippedSeconds(entry, windowStart, windowEnd);
            long secsCurrent = clippedSeconds(entry, currentStart, currentEnd);
            if (secs4Weeks <= 0 && secsCurrent <= 0) {
                continue;
            }

            String subject = hasText(entry.getSubject()) ? entry.getSubject().trim() : "Sem materia";
            subject4WeeksSeconds.merge(subject, secs4Weeks, Long::sum);
            if (secsCurrent > 0) {
                subjectCurrentSeconds.merge(subject, secsCurrent, Long::sum);
            }

            if (hasText(entry.getProjectName())) {
                String project = entry.getProjectName().trim();
                project4WeeksSeconds.merge(project, secs4Weeks, Long::sum);
                if (secsCurrent > 0) {
                    projectCurrentSeconds.merge(project, secsCurrent, Long::sum);
                }
            }

            if (hasText(entry.getTagNames())) {
                for (String tag : splitTags(entry.getTagNames())) {
                    tag4WeeksSeconds.merge(tag, secs4Weeks, Long::sum);
                    if (secsCurrent > 0) {
                        tagCurrentSeconds.merge(tag, secsCurrent, Long::sum);
                    }
                }
            }
        }

        long totalSubject4WeeksSeconds = subject4WeeksSeconds.values().stream().mapToLong(Long::longValue).sum();
        long totalProject4WeeksSeconds = project4WeeksSeconds.values().stream().mapToLong(Long::longValue).sum();
        long totalTag4WeeksSeconds = tag4WeeksSeconds.values().stream().mapToLong(Long::longValue).sum();

        return new DistributionSnapshot(
                currentWeekStart,
                last4WeeksStart,
                currentWeekEnd,
                toBreakdownList(subjectCurrentSeconds, subject4WeeksSeconds, totalSubject4WeeksSeconds),
                toBreakdownList(projectCurrentSeconds, project4WeeksSeconds, totalProject4WeeksSeconds),
                toBreakdownList(tagCurrentSeconds, tag4WeeksSeconds, totalTag4WeeksSeconds)
        );
    }

    private List<BreakdownItem> toBreakdownList(
            Map<String, Long> currentSecondsMap,
            Map<String, Long> fourWeeksSecondsMap,
            long totalFourWeeksSeconds
    ) {
        Set<String> keys = new LinkedHashSet<>();
        keys.addAll(fourWeeksSecondsMap.keySet());
        keys.addAll(currentSecondsMap.keySet());

        return keys.stream()
                .map(name -> {
                    long currentSecs = currentSecondsMap.getOrDefault(name, 0L);
                    long fourWeeksSecs = fourWeeksSecondsMap.getOrDefault(name, 0L);
                    int sharePct = totalFourWeeksSeconds > 0
                            ? (int) Math.round((fourWeeksSecs * 100.0) / totalFourWeeksSeconds)
                            : 0;
                    return new BreakdownItem(
                            name,
                            roundHoursFromSeconds(currentSecs),
                            roundHoursFromSeconds(fourWeeksSecs),
                            sharePct
                    );
                })
                .sorted(Comparator
                        .comparingDouble(BreakdownItem::last4WeeksHours).reversed()
                        .thenComparing(Comparator.comparingDouble(BreakdownItem::currentWeekHours).reversed())
                        .thenComparing(BreakdownItem::name))
                .limit(MAX_BREAKDOWN_ITEMS)
                .toList();
    }

    private HistorySnapshot buildHistory(
            LocalDate currentWeekStart,
            LocalDate currentWeekEnd,
            DistributionSnapshot distribution
    ) {
        List<WeeklyStudy> recentWeeks = weeklyStudyRepository
                .findByWeekStartBetweenOrderByWeekStartDesc(currentWeekStart.minusWeeks(MAX_SYNCED_WEEKS), currentWeekEnd)
                .stream()
                .limit(MAX_SYNCED_WEEKS)
                .toList();

        List<SyncedWeekSnapshot> syncedWeekSnapshots = recentWeeks.stream()
                .map(week -> new SyncedWeekSnapshot(
                        week.getWeekStart(),
                        week.getWeekEnd(),
                        roundHours(week.getTotalMinutes()),
                        week.getNotionTime(),
                        week.getSyncedAt()
                ))
                .toList();

        List<WeeklyStudy> completedLast4 = recentWeeks.stream()
                .filter(week -> !week.getWeekStart().isBefore(currentWeekStart.minusWeeks(4))
                        && week.getWeekStart().isBefore(currentWeekStart))
                .toList();

        double avgWeeklyHours = completedLast4.isEmpty()
                ? roundHours(Math.round(
                distribution.bySubject().stream().mapToDouble(BreakdownItem::last4WeeksHours).sum() * 60.0 / 4.0))
                : roundHours(Math.round(completedLast4.stream().mapToLong(WeeklyStudy::getTotalMinutes).average().orElse(0.0)));

        String trendSummary = summarizeTrend(recentWeeks, currentWeekStart);

        BreakdownItem topSubject = distribution.bySubject().isEmpty() ? null : distribution.bySubject().get(0);
        String topSubjectName = topSubject != null ? topSubject.name() : null;
        int topSubjectShare = topSubject != null ? topSubject.shareLast4WeeksPct() : 0;

        return new HistorySnapshot(
                avgWeeklyHours,
                trendSummary,
                topSubjectName,
                topSubjectShare,
                syncedWeekSnapshots
        );
    }

    private String summarizeTrend(List<WeeklyStudy> recentWeeksDesc, LocalDate currentWeekStart) {
        List<WeeklyStudy> completed = recentWeeksDesc.stream()
                .filter(week -> week.getWeekStart().isBefore(currentWeekStart))
                .toList();
        if (completed.size() < 2) {
            return "insufficient_history";
        }
        long latestMinutes = completed.get(0).getTotalMinutes();
        double priorAverage = completed.stream()
                .skip(1)
                .limit(3)
                .mapToLong(WeeklyStudy::getTotalMinutes)
                .average()
                .orElse(latestMinutes);
        if (priorAverage == 0) {
            return latestMinutes > 0 ? "increasing" : "stable_zero";
        }
        double ratio = latestMinutes / priorAverage;
        if (ratio >= 1.15) {
            return "increasing";
        }
        if (ratio <= 0.85) {
            return "decreasing";
        }
        return "consistent";
    }

    private SyncStatusSnapshot buildSyncStatus() {
        IntegrationSettingsDto settings = integrationSettingsService.getSettings();
        List<SyncRun> runs = syncRunRepository.findTop50ByOrderByCreatedAtDesc();
        LastSyncRunSnapshot lastSync = runs.isEmpty() ? null : toLastSyncRunSnapshot(runs.get(0));
        return new SyncStatusSnapshot(
                settings.clockifyConfigured(),
                settings.notionConfigured(),
                lastSync
        );
    }

    private LastSyncRunSnapshot toLastSyncRunSnapshot(SyncRun run) {
        return new LastSyncRunSnapshot(
                run.getStatus().name(),
                run.getWeekStart(),
                run.getTriggeredBy(),
                run.getTotalMinutes(),
                run.getCreatedAt(),
                run.getFinishedAt(),
                run.getErrorMessage()
        );
    }

    private long clippedSeconds(StudyEntry entry, Instant rangeStart, Instant rangeEnd) {
        Instant startedAt = entry.getStartedAt().isAfter(rangeStart) ? entry.getStartedAt() : rangeStart;
        Instant endedAt = entry.getEndedAt().isBefore(rangeEnd) ? entry.getEndedAt() : rangeEnd;
        return startedAt.isBefore(endedAt) ? Duration.between(startedAt, endedAt).getSeconds() : 0L;
    }

    private List<String> splitTags(String tagNames) {
        List<String> tags = new ArrayList<>();
        for (String raw : tagNames.split(",")) {
            if (hasText(raw)) {
                tags.add(raw.trim());
            }
        }
        return tags;
    }

    private double roundHours(long minutes) {
        return Math.round((minutes / 60.0) * 100.0) / 100.0;
    }

    private double roundHoursFromSeconds(long seconds) {
        return Math.round((seconds / 3600.0) * 100.0) / 100.0;
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String dayOfWeekPtBr(DayOfWeek dayOfWeek) {
        return switch (dayOfWeek) {
            case MONDAY -> "segunda-feira";
            case TUESDAY -> "terca-feira";
            case WEDNESDAY -> "quarta-feira";
            case THURSDAY -> "quinta-feira";
            case FRIDAY -> "sexta-feira";
            case SATURDAY -> "sabado";
            case SUNDAY -> "domingo";
        };
    }
}
