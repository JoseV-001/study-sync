package com.josev001.study_sync.Scheduler;

import com.josev001.study_sync.dto.SyncResultDto;
import com.josev001.study_sync.service.IntegrationSettingsService;
import com.josev001.study_sync.service.StudySyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;

@Component
public class StudySyncScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(StudySyncScheduler.class);

    private final StudySyncService studySyncService;
    private final IntegrationSettingsService settingsService;
    private final boolean syncOnStartup;
    private final boolean scheduleEnabled;
    private final ZoneId scheduleZone;

    public StudySyncScheduler(
            StudySyncService studySyncService,
            IntegrationSettingsService settingsService,
            @Value("${study-sync.sync-on-startup:true}") boolean syncOnStartup,
            @Value("${study-sync.schedule.enabled:true}") boolean scheduleEnabled,
            @Value("${study-sync.schedule.zone:America/Sao_Paulo}") String scheduleZone
    ) {
        this.studySyncService = studySyncService;
        this.settingsService = settingsService;
        this.syncOnStartup = syncOnStartup;
        this.scheduleEnabled = scheduleEnabled;
        this.scheduleZone = ZoneId.of(scheduleZone);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void syncOnStartup() {
        if (syncOnStartup && settingsService.shouldSyncOnStartup()) {
            syncPreviousWeek("startup");
        }
    }

    @Scheduled(
            cron = "0 * * * * *",
            zone = "${study-sync.schedule.zone:America/Sao_Paulo}"
    )

    public void syncWeeklyStudyTime() {
        if (!scheduleEnabled) {
            return;
        }
        LocalDateTime now = LocalDateTime.now(scheduleZone).withSecond(0).withNano(0);
        if (!settingsService.shouldRunAutomaticSync(now.getDayOfWeek(), now.toLocalTime())) {
            return;
        }

        String runKey = now.toLocalDate() + "-" + now.toLocalTime();
        if (settingsService.hasAutomaticSyncRun(runKey)) {
            return;
        }
        if (syncPreviousWeek("scheduler")) {
            settingsService.markAutomaticSyncRun(runKey);
        }
    }

    private boolean syncPreviousWeek(String trigger) {
        if (!settingsService.getSettings().clockifyConfigured()) {
            logger.info("Sincronizacao ({}, fuso {}) ignorada: Clockify ainda nao foi configurado.", trigger, scheduleZone);
            return false;
        }

        try {
            SyncResultDto result = studySyncService.syncPreviousWeek(trigger);

            logger.info(
                    "Sincronizacao ({}, fuso {}) concluida para {} a {}: tempo={}, notionAtualizado={}",
                    trigger,
                    scheduleZone,
                    result.weekStartDate(),
                    result.weekEndDate(),
                    result.syncedTime(),
                    result.notionUpdated()
            );
            return true;
        } catch (Exception e) {
            logger.error(
                    "Erro na sincronizacao ({}, fuso {}) com Clockify/Notion: {}",
                    trigger,
                    scheduleZone,
                    e.getMessage(),
                    e
            );
            return false;
        }
    }
}
