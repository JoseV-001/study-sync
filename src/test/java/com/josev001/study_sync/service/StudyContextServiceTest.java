package com.josev001.study_sync.service;

import com.josev001.study_sync.dto.IntegrationSettingsDto;
import com.josev001.study_sync.dto.StudyContextSnapshotDto;
import com.josev001.study_sync.dto.StudyGoalProgressDto;
import com.josev001.study_sync.dto.SubjectGoalProgressDto;
import com.josev001.study_sync.persistence.StudyEntry;
import com.josev001.study_sync.persistence.SyncRun;
import com.josev001.study_sync.persistence.SyncRunRepository;
import com.josev001.study_sync.persistence.SyncRunStatus;
import com.josev001.study_sync.persistence.WeeklyStudy;
import com.josev001.study_sync.persistence.WeeklyStudyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudyContextServiceTest {

    private static final ZoneId APP_ZONE = ZoneId.of("America/Sao_Paulo");

    @Mock
    private StudyEntryService studyEntryService;
    @Mock
    private StudyGoalService studyGoalService;
    @Mock
    private SubjectGoalService subjectGoalService;
    @Mock
    private WeeklyStudyRepository weeklyStudyRepository;
    @Mock
    private SyncRunRepository syncRunRepository;
    @Mock
    private IntegrationSettingsService integrationSettingsService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void buildsCompactSnapshotWithGoalsDistributionTrendAndSyncStatus() {
        // Thursday, 2026-12-10 in Sao Paulo -> week 2026-12-07..2026-12-13 -> 3 days after today (4 incl. today)
        Clock clock = Clock.fixed(Instant.parse("2026-12-10T18:00:00Z"), APP_ZONE);
        LocalDate today = LocalDate.of(2026, 12, 10);
        LocalDate weekStart = LocalDate.of(2026, 12, 7);
        LocalDate weekEnd = LocalDate.of(2026, 12, 13);
        LocalDate last4WeeksStart = LocalDate.of(2026, 11, 16);

        when(studyGoalService.getProgress()).thenReturn(new StudyGoalProgressDto(
                today,
                weekStart,
                weekEnd,
                120,
                600,
                60,
                240,
                50,
                40,
                false,
                false
        ));
        when(subjectGoalService.getProgress()).thenReturn(List.of(
                new SubjectGoalProgressDto(1L, "Spring Boot", 300, 180, 60, false),
                new SubjectGoalProgressDto(2L, "PostgreSQL", 180, 0, 0, false)
        ));

        StudyEntry currentSpring = entry(
                "e1",
                "Backend",
                "Spring Boot",
                "java, api",
                "2026-12-09T13:00:00Z",
                "2026-12-09T16:00:00Z"
        );
        StudyEntry currentSql = entry(
                "e2",
                "Dados",
                "SQL Avancado",
                "sql",
                "2026-12-08T13:00:00Z",
                "2026-12-08T14:00:00Z"
        );
        StudyEntry olderSpring = entry(
                "e3",
                "Backend",
                "Spring Boot",
                "java",
                "2026-11-24T13:00:00Z",
                "2026-11-24T19:00:00Z"
        );
        when(studyEntryService.getEntriesBetween(last4WeeksStart, weekEnd))
                .thenReturn(List.of(currentSpring, currentSql, olderSpring));

        when(weeklyStudyRepository.findByWeekStartBetweenOrderByWeekStartDesc(weekStart.minusWeeks(8), weekEnd))
                .thenReturn(List.of(
                        new WeeklyStudy(LocalDate.of(2026, 11, 30), LocalDate.of(2026, 12, 6), 300, "5:00H", Instant.parse("2026-12-07T00:00:00Z")),
                        new WeeklyStudy(LocalDate.of(2026, 11, 23), LocalDate.of(2026, 11, 29), 600, "10:00H", Instant.parse("2026-11-30T00:00:00Z"))
                ));

        when(integrationSettingsService.getSettings())
                .thenReturn(new IntegrationSettingsDto(true, true, true));
        when(syncRunRepository.findTop50ByOrderByCreatedAtDesc())
                .thenReturn(List.of(new SyncRun(
                        LocalDate.of(2026, 11, 30),
                        "manual",
                        SyncRunStatus.SUCCESS,
                        300L,
                        null,
                        Instant.parse("2026-12-07T00:00:00Z"),
                        Instant.parse("2026-12-07T00:00:05Z")
                )));

        StudyContextService service = new StudyContextService(
                studyEntryService,
                studyGoalService,
                subjectGoalService,
                weeklyStudyRepository,
                syncRunRepository,
                integrationSettingsService,
                objectMapper,
                clock
        );

        StudyContextSnapshotDto snapshot = service.buildSnapshot();
        String json = service.buildCompactSnapshotJson();
        JsonNode parsedJson = objectMapper.readTree(json);

        assertThat(snapshot.period().currentDate()).isEqualTo(today);
        assertThat(snapshot.period().dayOfWeek()).isEqualTo("quinta-feira");
        assertThat(snapshot.period().daysRemainingAfterToday()).isEqualTo(3);
        assertThat(snapshot.period().daysLeftIncludingToday()).isEqualTo(4);

        assertThat(snapshot.weeklyGoal().studiedHours()).isEqualTo(4.0);
        assertThat(snapshot.weeklyGoal().weeklyGoalHours()).isEqualTo(10.0);
        assertThat(snapshot.weeklyGoal().completionPercentage()).isEqualTo(40);
        assertThat(snapshot.weeklyGoal().remainingHours()).isEqualTo(6.0);

        assertThat(snapshot.distribution().bySubject())
                .extracting(StudyContextSnapshotDto.BreakdownItem::name)
                .containsExactly("Spring Boot", "SQL Avancado");
        assertThat(snapshot.distribution().bySubject().getFirst().currentWeekHours()).isEqualTo(3.0);
        assertThat(snapshot.distribution().bySubject().getFirst().last4WeeksHours()).isEqualTo(9.0);
        assertThat(snapshot.distribution().bySubject().getFirst().shareLast4WeeksPct()).isEqualTo(90);

        assertThat(snapshot.distribution().byProject())
                .extracting(StudyContextSnapshotDto.BreakdownItem::name)
                .containsExactly("Backend", "Dados");
        assertThat(snapshot.distribution().byTag())
                .extracting(StudyContextSnapshotDto.BreakdownItem::name)
                .containsExactly("java", "api", "sql");

        assertThat(snapshot.history().trendSummary()).isEqualTo("decreasing");
        assertThat(snapshot.history().topSubjectLast4Weeks()).isEqualTo("Spring Boot");
        assertThat(snapshot.history().topSubjectShareLast4WeeksPct()).isEqualTo(90);
        assertThat(snapshot.syncStatus().clockifyConfigured()).isTrue();
        assertThat(snapshot.syncStatus().notionConfigured()).isTrue();
        assertThat(snapshot.syncStatus().lastSync().status()).isEqualTo("SUCCESS");

        assertThat(parsedJson.path("period").path("timezone").asString()).isEqualTo("America/Sao_Paulo");
        assertThat(parsedJson.path("weeklyGoal").path("remainingHours").asDouble()).isEqualTo(6.0);
        assertThat(json).doesNotContain("\n");
    }

    private StudyEntry entry(
            String id,
            String projectName,
            String subject,
            String tagNames,
            String start,
            String end
    ) {
        Instant startedAt = Instant.parse(start);
        Instant endedAt = Instant.parse(end);
        return new StudyEntry(
                id,
                "proj-" + projectName,
                "task-" + subject,
                projectName,
                subject,
                "tag-id",
                tagNames,
                "Sessao de estudo",
                subject,
                "Topico",
                startedAt,
                endedAt,
                Duration.between(startedAt, endedAt).toMinutes(),
                startedAt.atZone(APP_ZONE).toLocalDate(),
                endedAt
        );
    }
}
