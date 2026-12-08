const state = { weeks: [], history: [], books: [], analytics: null, knownSubjects: [], personalNotionEnabled: false, setupWasOpened: false };
const coachState = { open: false, busy: false, statusLoaded: false, history: [], sessionTokens: 0, lastTokens: 0, model: '' };

const elements = {
    analyticsActiveDays: document.querySelector('#analytics-active-days'),
    analyticsAverage: document.querySelector('#analytics-average'),
    analyticsFrom: document.querySelector('#analytics-from'),
    analyticsGranularity: document.querySelector('#analytics-granularity'),
    analyticsLeastDay: document.querySelector('#analytics-least-day'),
    analyticsLeastDayDetail: document.querySelector('#analytics-least-day-detail'),
    analyticsMessage: document.querySelector('#analytics-message'),
    analyticsMostDay: document.querySelector('#analytics-most-day'),
    analyticsMostDayDetail: document.querySelector('#analytics-most-day-detail'),
    analyticsPeakHour: document.querySelector('#analytics-peak-hour'),
    analyticsPeakHourDetail: document.querySelector('#analytics-peak-hour-detail'),
    analyticsRange: document.querySelector('#analytics-range'),
    analyticsState: document.querySelector('#analytics-state'),
    analyticsTo: document.querySelector('#analytics-to'),
    analyticsTopSubject: document.querySelector('#analytics-top-subject'),
    analyticsTopSubjectDetail: document.querySelector('#analytics-top-subject-detail'),
    analyticsTotal: document.querySelector('#analytics-total'),
    assistantForm: document.querySelector('#assistant-form'),
    assistantQuestion: document.querySelector('#assistant-question'),
    assistantMessages: document.querySelector('#assistant-messages'),
    assistantStatus: document.querySelector('#assistant-status'),
    assistantClear: document.querySelector('#assistant-clear'),
    coachBackdrop: document.querySelector('#coach-backdrop'),
    coachClearButton: document.querySelector('#coach-clear-button'),
    coachCloseButton: document.querySelector('#coach-close-button'),
    coachDrawer: document.querySelector('#coach-drawer'),
    coachForm: document.querySelector('#coach-form'),
    coachInput: document.querySelector('#coach-input'),
    coachMessages: document.querySelector('#coach-messages'),
    coachModelBadge: document.querySelector('#coach-model-badge'),
    coachSendButton: document.querySelector('#coach-send-button'),
    coachStatus: document.querySelector('#coach-status'),
    coachSuggestions: document.querySelector('#coach-suggestions'),
    coachToggleButton: document.querySelector('#coach-toggle-button'),
    coachTokenSummary: document.querySelector('#coach-token-summary'),
    reportPeriod: document.querySelector('#report-period'),
    reportDate: document.querySelector('#report-date'),
    reportApplyButton: document.querySelector('#report-apply-button'),
    reportCsvButton: document.querySelector('#report-csv-button'),
    reportPdfButton: document.querySelector('#report-pdf-button'),
    reportCopyButton: document.querySelector('#report-copy-button'),
    reportStatus: document.querySelector('#report-status'),
    reportContent: document.querySelector('#report-content'),
    reportPeriodLabel: document.querySelector('#report-period-label'),
    reportComparisonLabel: document.querySelector('#report-comparison-label'),
    reportTotal: document.querySelector('#report-total'),
    reportDateRange: document.querySelector('#report-date-range'),
    reportPreviousTotal: document.querySelector('#report-previous-total'),
    reportPreviousRange: document.querySelector('#report-previous-range'),
    reportChange: document.querySelector('#report-change'),
    reportActiveDays: document.querySelector('#report-active-days'),
    reportChartTotal: document.querySelector('#report-chart-total'),
    reportDailyChart: document.querySelector('#report-daily-chart'),
    reportSubjectChart: document.querySelector('#report-subject-chart'),
    reportShareSummary: document.querySelector('#report-share-summary'),
    automaticSyncDay: document.querySelector('#automatic-sync-day'),
    automaticSyncEnabled: document.querySelector('#automatic-sync-enabled'),
    automaticSyncForm: document.querySelector('#automatic-sync-form'),
    automaticSyncMessage: document.querySelector('#automatic-sync-message'),
    automaticSyncOnStartup: document.querySelector('#automatic-sync-on-startup'),
    automaticSyncTime: document.querySelector('#automatic-sync-time'),
    saveAutomaticSyncButton: document.querySelector('#save-automatic-sync-button'),
    applyAnalyticsButton: document.querySelector('#apply-analytics-button'),
    averageHours: document.querySelector('#average-hours'),
    bookAuthor: document.querySelector('#book-author'),
    bookCurrentPage: document.querySelector('#book-current-page'),
    bookForm: document.querySelector('#book-form'),
    bookFormMessage: document.querySelector('#book-form-message'),
    bookId: document.querySelector('#book-id'),
    bookStatus: document.querySelector('#book-status'),
    bookWeeklyPageGoal: document.querySelector('#book-weekly-page-goal'),
    booksList: document.querySelector('#books-list'),
    booksState: document.querySelector('#books-state'),
    bookTargetDate: document.querySelector('#book-target-date'),
    bookTitle: document.querySelector('#book-title'),
    bookTotalPages: document.querySelector('#book-total-pages'),
    cancelBookEditButton: document.querySelector('#cancel-book-edit-button'),
    backupMessage: document.querySelector('#backup-message'),
    automaticBackupEnabled: document.querySelector('#automatic-backup-enabled'),
    automaticBackupRetention: document.querySelector('#automatic-backup-retention'),
    automaticBackupTime: document.querySelector('#automatic-backup-time'),
    backupSettingsForm: document.querySelector('#backup-settings-form'),
    createBackupNowButton: document.querySelector('#create-backup-now-button'),
    saveBackupSettingsButton: document.querySelector('#save-backup-settings-button'),
    clockifyApiKey: document.querySelector('#clockify-api-key'),
    clockifyTestMessage: document.querySelector('#clockify-test-message'),
    testClockifyButton: document.querySelector('#test-clockify-button'),
    currentWeekButton: document.querySelector('#current-week-button'),
    dailyGoalCurrent: document.querySelector('#daily-goal-current'),
    downloadBackupButton: document.querySelector('#download-backup-button'),
    exportEntriesButton: document.querySelector('#export-entries-button'),
    dailyGoalHours: document.querySelector('#daily-goal-hours'),
    dailyGoalProgress: document.querySelector('#daily-goal-progress'),
    dailyGoalStatus: document.querySelector('#daily-goal-status'),
    dailyGoalTarget: document.querySelector('#daily-goal-target'),
    diagnosticClockify: document.querySelector('#diagnostic-clockify'),
    diagnosticDataDirectory: document.querySelector('#diagnostic-data-directory'),
    diagnosticJavaHome: document.querySelector('#diagnostic-java-home'),
    diagnosticJavaVersion: document.querySelector('#diagnostic-java-version'),
    diagnosticMode: document.querySelector('#diagnostic-mode'),
    diagnosticNotion: document.querySelector('#diagnostic-notion'),
    diagnosticPort: document.querySelector('#diagnostic-port'),
    diagnosticVersion: document.querySelector('#diagnostic-version'),
    diagnosticWorkingDirectory: document.querySelector('#diagnostic-working-directory'),
    goalsForm: document.querySelector('#goals-form'),
    goalsMessage: document.querySelector('#goals-message'),
    goalsSettingsMessage: document.querySelector('#goals-settings-message'),
    settingsSubjectGoalsList: document.querySelector('#settings-subject-goals-list'),
    saveGoalsButton: document.querySelector('#save-goals-button'),
    historyState: document.querySelector('#history-state'),
    historyTableBody: document.querySelector('#history-table-body'),
    hourChart: document.querySelector('#hour-chart'),
    importAnalyticsButton: document.querySelector('#import-analytics-button'),
    lastRefresh: document.querySelector('#last-refresh'),
    lastStatus: document.querySelector('#last-status'),
    lastStatusDetail: document.querySelector('#last-status-detail'),
    notionApiKey: document.querySelector('#notion-api-key'),
    notionDataSourceId: document.querySelector('#notion-data-source-id'),
    notionDateProperty: document.querySelector('#notion-date-property'),
    notionHoursProperty: document.querySelector('#notion-hours-property'),
    notionColumnHeader: document.querySelector('#notion-column-header'),
    pageSubtitle: document.querySelector('#page-subtitle'),
    pageTitle: document.querySelector('#page-title'),
    periodHours: document.querySelector('#period-hours'),
    periodRange: document.querySelector('#period-range'),
    personalNotionNote: document.querySelector('#personal-notion-note'),
    personalNotionSettings: document.querySelector('#personal-notion-settings'),
    previousWeekButton: document.querySelector('#previous-week-button'),
    importAllButton: document.querySelector('#import-all-button'),
    importAllLabel: document.querySelector('#import-all-label'),
    refreshButton: document.querySelector('#refresh-button'),
    reclassifySubjectsButton: document.querySelector('#reclassify-subjects-button'),
    shutdownButton: document.querySelector('#shutdown-button'),
    restoreBackupButton: document.querySelector('#restore-backup-button'),
    restoreBackupInput: document.querySelector('#restore-backup-input'),
    saveSettingsButton: document.querySelector('#save-settings-button'),
    setupClockifyApiKey: document.querySelector('#setup-clockify-api-key'),
    setupConnectButton: document.querySelector('#setup-connect-button'),
    setupConnectStep: document.querySelector('#setup-connect-step'),
    setupFinishButton: document.querySelector('#setup-finish-button'),
    setupForm: document.querySelector('#setup-form'),
    setupMessage: document.querySelector('#setup-message'),
    setupModal: document.querySelector('#setup-modal'),
    setupSuccessStep: document.querySelector('#setup-success-step'),
    settingsForm: document.querySelector('#settings-form'),
    settingsMessage: document.querySelector('#settings-message'),
    settingsState: document.querySelector('#settings-state'),
    setupGuide: document.querySelector('#setup-guide'),
    sidebarConnection: document.querySelector('#sidebar-connection'),
    subjectChart: document.querySelector('#subject-chart'),
    subjectGoalHours: document.querySelector('#subject-goal-hours'),
    subjectGoalMessage: document.querySelector('#subject-goal-message'),
    subjectGoalName: document.querySelector('#subject-goal-name'),
    subjectGoalOptions: document.querySelector('#subject-goal-options'),
    subjectGoalsForm: document.querySelector('#subject-goals-form'),
    subjectGoalsList: document.querySelector('#subject-goals-list'),
    syncMessage: document.querySelector('#sync-message'),
    syncSourceLabel: document.querySelector('#sync-source-label'),
    trendChart: document.querySelector('#trend-chart'),
    trendChartTitle: document.querySelector('#trend-chart-title'),
    trendChartTotal: document.querySelector('#trend-chart-total'),
    weeklyGoalCurrent: document.querySelector('#weekly-goal-current'),
    weeklyGoalProgress: document.querySelector('#weekly-goal-progress'),
    weeklyGoalStatus: document.querySelector('#weekly-goal-status'),
    weeklyGoalTarget: document.querySelector('#weekly-goal-target'),
    weekdayChart: document.querySelector('#weekday-chart'),
    weeklyGoalHours: document.querySelector('#weekly-goal-hours'),
    weeksCount: document.querySelector('#weeks-count'),
    weeksState: document.querySelector('#weeks-state'),
    weeksTableBody: document.querySelector('#weeks-table-body')
};

const viewMeta = {
    overview: ['Visao geral', 'Acompanhe seu ritmo e sua constancia.'],
    analytics: ['Analises', 'Entenda os dias e horarios em que voce rende melhor.'],
    syncs: ['Sincronizacoes', 'Atualize os registros e acompanhe suas semanas.'],
    books: ['Livros', 'Acompanhe suas leituras e seu progresso por paginas.'],
    history: ['Historico', 'Consulte todas as execucoes e eventuais falhas.'],
    assistant: ['Assistente', 'Tire duvidas sobre seus estudos e os recursos do sistema.'],
    reports: ['Relatorios', 'Compare periodos e acompanhe sua evolucao.'],
    settings: ['Configuracoes', 'Gerencie as integracoes usadas pelo Study Sync.']
};

function dateToInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function initializeAnalyticsFilters() {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - 29);
    elements.analyticsFrom.value = dateToInput(start);
    elements.analyticsTo.value = dateToInput(today);
}

function parseDate(value) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
}

function formatDate(value) {
    if (!value) return '--';
    return parseDate(value).toLocaleDateString('pt-BR');
}

function formatDateTime(value) {
    if (!value) return '--';
    return new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

function formatMinutes(minutes) {
    const totalMinutes = Number(minutes || 0);
    return `${Math.floor(totalMinutes / 60)}h ${String(totalMinutes % 60).padStart(2, '0')}min`;
}

function formatHours(minutes) {
    return `${(Number(minutes || 0) / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h`;
}

function formatGoalInput(minutes) {
    return minutes ? String(Number((minutes / 60).toFixed(2))) : '';
}

function statusLabel(status) {
    return { SUCCESS: 'Concluida', RUNNING: 'Em andamento', FAILED: 'Falhou' }[status] || status || '--';
}

function setEmptyState(element, colspan, message, error = false) {
    element.innerHTML = '';
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = colspan;
    cell.className = error ? 'empty-state error-text' : 'empty-state';
    cell.textContent = message;
    row.appendChild(cell);
    element.appendChild(row);
}

function renderSettings(settings, openSetup = false) {
    const clockify = settings.clockifyConfigured ? 'Clockify configurado' : 'Clockify pendente';
    state.personalNotionEnabled = settings.personalNotionEnabled;
    elements.settingsState.textContent = settings.personalNotionEnabled
        ? `${clockify} - ${settings.notionConfigured ? 'Notion configurado' : 'Notion pendente'}`
        : clockify;
    elements.sidebarConnection.textContent = settings.clockifyConfigured ? 'Clockify conectado' : 'Configuracao pendente';
    elements.personalNotionNote.hidden = !settings.personalNotionEnabled;
    elements.personalNotionSettings.hidden = !settings.personalNotionEnabled;
    elements.notionColumnHeader.hidden = !settings.personalNotionEnabled;
    elements.syncSourceLabel.textContent = settings.personalNotionEnabled ? 'CLOCKIFY + NOTION' : 'CLOCKIFY';
    elements.setupGuide.hidden = settings.clockifyConfigured;
    elements.testClockifyButton.disabled = !settings.clockifyConfigured;
    if (!settings.clockifyConfigured && openSetup && !state.setupWasOpened) showSetup();
}

function renderDiagnostics(diagnostics) {
    elements.diagnosticVersion.textContent = diagnostics.version;
    const currentHost = (typeof window !== 'undefined' && window.location && window.location.hostname) ? window.location.hostname : 'localhost';
    elements.diagnosticPort.textContent = `${currentHost}:${diagnostics.port}`;
    elements.diagnosticMode.textContent = diagnostics.mode;
    elements.diagnosticClockify.textContent = diagnostics.clockifyConfigured ? 'Configurado' : 'Pendente';
    elements.diagnosticNotion.textContent = diagnostics.notionConfigured ? 'Configurado' : 'Nao configurado';
    elements.diagnosticDataDirectory.textContent = diagnostics.dataDirectory;
    elements.diagnosticWorkingDirectory.textContent = diagnostics.workingDirectory;
    elements.diagnosticJavaVersion.textContent = diagnostics.javaVersion;
    elements.diagnosticJavaHome.textContent = diagnostics.javaHome;
}

function renderAutomaticSync(settings) {
    elements.automaticSyncEnabled.checked = settings.enabled;
    elements.automaticSyncOnStartup.checked = settings.syncOnStartup;
    elements.automaticSyncDay.value = settings.dayOfWeek;
    elements.automaticSyncTime.value = settings.time;
    elements.automaticSyncMessage.textContent = settings.enabled
        ? `Ativa para ${formatAutomaticSyncDay(settings.dayOfWeek)} as ${settings.time}.`
        : 'Desativada. Os botoes manuais continuam disponiveis.';
}

function renderBackupSettings(settings) {
    elements.automaticBackupEnabled.checked = settings.enabled;
    elements.automaticBackupTime.value = settings.time;
    elements.automaticBackupRetention.value = settings.retention;
    elements.backupMessage.textContent = `${settings.enabled ? `Ativo as ${settings.time}.` : 'Desativado.'} Ultimo backup: ${settings.lastBackup}. Pasta: ${settings.directory}`;
}

function formatAutomaticSyncDay(day) {
    return {
        MONDAY: 'segundas-feiras', TUESDAY: 'tercas-feiras', WEDNESDAY: 'quartas-feiras',
        THURSDAY: 'quintas-feiras', FRIDAY: 'sextas-feiras', SATURDAY: 'sabados', SUNDAY: 'domingos'
    }[day] || day;
}

function showSetup() {
    state.setupWasOpened = true;
    elements.setupConnectStep.hidden = false;
    elements.setupSuccessStep.hidden = true;
    elements.setupModal.hidden = false;
    document.body.classList.add('is-onboarding');
    window.setTimeout(() => elements.setupClockifyApiKey.focus(), 0);
}

function closeSetup() {
    elements.setupModal.hidden = true;
    document.body.classList.remove('is-onboarding');
}

function renderGoalsSettings(goals) {
    elements.dailyGoalHours.value = formatGoalInput(goals.dailyMinutes);
    elements.weeklyGoalHours.value = formatGoalInput(goals.weeklyMinutes);
}

function renderGoals(progress) {
    const dailyConfigured = progress.dailyGoalMinutes > 0;
    const weeklyConfigured = progress.weeklyGoalMinutes > 0;
    const dailyPercentage = dailyConfigured ? progress.dailyProgressPercentage : 0;
    const weeklyPercentage = weeklyConfigured ? progress.weeklyProgressPercentage : 0;

    elements.dailyGoalCurrent.textContent = formatMinutes(progress.todayMinutes);
    elements.dailyGoalTarget.textContent = dailyConfigured ? `Meta: ${formatMinutes(progress.dailyGoalMinutes)}` : 'Sem meta definida';
    elements.dailyGoalStatus.textContent = dailyConfigured
        ? (progress.dailyGoalReached ? 'Concluida' : `${dailyPercentage}%`)
        : 'Desativada';
    elements.dailyGoalProgress.style.setProperty('--goal-size', `${Math.min(dailyPercentage, 100)}%`);
    elements.dailyGoalProgress.classList.toggle('goal-reached', progress.dailyGoalReached);

    elements.weeklyGoalCurrent.textContent = formatMinutes(progress.weekMinutes);
    elements.weeklyGoalTarget.textContent = weeklyConfigured ? `Meta: ${formatMinutes(progress.weeklyGoalMinutes)}` : 'Sem meta definida';
    elements.weeklyGoalStatus.textContent = weeklyConfigured
        ? (progress.weeklyGoalReached ? 'Concluida' : `${weeklyPercentage}%`)
        : 'Desativada';
    elements.weeklyGoalProgress.style.setProperty('--goal-size', `${Math.min(weeklyPercentage, 100)}%`);
    elements.weeklyGoalProgress.classList.toggle('goal-reached', progress.weeklyGoalReached);

    elements.goalsMessage.textContent = dailyConfigured || weeklyConfigured
        ? `Semana de ${formatDate(progress.weekStart)} a ${formatDate(progress.weekEnd)}.`
        : 'Defina suas metas em Configuracoes para acompanhar seu progresso.';
}

function renderSubjectGoalRows(container, goals) {
    container.innerHTML = '';
    if (!goals.length) {
        const empty = document.createElement('p');
        empty.className = 'goals-message';
        empty.textContent = 'Nenhuma meta por materia configurada.';
        container.appendChild(empty);
        return;
    }

    goals.forEach((goal) => {
        const row = document.createElement('article');
        row.className = 'subject-goal-row';
        const heading = document.createElement('div');
        heading.className = 'subject-goal-heading';
        const subject = document.createElement('strong');
        subject.textContent = goal.subject;
        const status = document.createElement('span');
        status.className = goal.goalReached ? 'goal-status goal-status-reached' : 'goal-status';
        status.textContent = goal.goalReached ? 'Concluida' : `${goal.progressPercentage}%`;
        heading.append(subject, status);
        const track = document.createElement('div');
        track.className = 'goal-progress-track';
        const fill = document.createElement('div');
        fill.className = `goal-progress-fill${goal.goalReached ? ' goal-reached' : ''}`;
        fill.style.setProperty('--goal-size', `${Math.min(goal.progressPercentage, 100)}%`);
        track.appendChild(fill);
        const footer = document.createElement('div');
        footer.className = 'subject-goal-footer';
        const summary = document.createElement('span');
        summary.textContent = `${formatMinutes(goal.studiedMinutes)} de ${formatMinutes(goal.weeklyGoalMinutes)} nesta semana`;
        const remove = document.createElement('button');
        remove.className = 'icon-button icon-button-small subject-goal-remove';
        remove.type = 'button';
        remove.dataset.goalId = goal.id;
        remove.title = `Remover meta de ${goal.subject}`;
        remove.setAttribute('aria-label', `Remover meta de ${goal.subject}`);
        remove.innerHTML = '<span class="icon icon-trash" aria-hidden="true"></span>';
        footer.append(summary, remove);
        row.append(heading, track, footer);
        container.appendChild(row);
    });
}

function renderSubjectGoals(goals) {
    renderSubjectGoalRows(elements.subjectGoalsList, goals);
    renderSubjectGoalRows(elements.settingsSubjectGoalsList, goals);
}

function bookStatusLabel(status) {
    return { PLANNED: 'Planejado', READING: 'Lendo', PAUSED: 'Pausado', COMPLETED: 'Concluido' }[status] || status;
}

function renderBooks(books) {
    state.books = books;
    elements.booksState.textContent = `${books.length} livro${books.length === 1 ? '' : 's'}`;
    elements.booksList.innerHTML = '';
    if (!books.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Nenhum livro cadastrado.';
        elements.booksList.appendChild(empty);
        return;
    }

    books.forEach((book) => {
        const card = document.createElement('article');
        card.className = 'book-card';
        const heading = document.createElement('div');
        heading.className = 'book-card-heading';
        const titleWrap = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = book.title;
        titleWrap.appendChild(title);
        if (book.author) {
            const author = document.createElement('p');
            author.textContent = book.author;
            titleWrap.appendChild(author);
        }
        const status = document.createElement('span');
        status.className = `book-status book-status-${String(book.status).toLowerCase()}`;
        status.textContent = bookStatusLabel(book.status);
        heading.append(titleWrap, status);
        const track = document.createElement('div');
        track.className = 'goal-progress-track';
        const fill = document.createElement('div');
        fill.className = 'goal-progress-fill';
        fill.style.setProperty('--goal-size', `${book.progressPercentage}%`);
        track.appendChild(fill);
        const details = document.createElement('div');
        details.className = 'book-card-details';
        const progress = document.createElement('strong');
        progress.textContent = `${book.currentPage} de ${book.totalPages} paginas (${book.progressPercentage}%)`;
        const target = document.createElement('span');
        const targetDate = book.targetDate ? `Terminar ate ${formatDate(book.targetDate)}` : 'Sem data final';
        const pace = book.weeklyPageGoal > 0
            ? `${book.estimatedWeeksToFinish} semana${book.estimatedWeeksToFinish === 1 ? '' : 's'} no ritmo da meta`
            : 'Sem meta semanal';
        target.textContent = `${book.remainingPages} paginas restantes. ${targetDate}. ${pace}`;
        details.append(progress, target);
        const actions = document.createElement('div');
        actions.className = 'book-card-actions';
        const edit = document.createElement('button');
        edit.className = 'button button-secondary button-compact';
        edit.type = 'button';
        edit.dataset.bookAction = 'edit';
        edit.dataset.bookId = book.id;
        edit.textContent = 'Editar';
        const remove = document.createElement('button');
        remove.className = 'icon-button icon-button-small subject-goal-remove';
        remove.type = 'button';
        remove.dataset.bookAction = 'delete';
        remove.dataset.bookId = book.id;
        remove.title = `Remover ${book.title}`;
        remove.setAttribute('aria-label', `Remover ${book.title}`);
        remove.innerHTML = '<span class="icon icon-trash" aria-hidden="true"></span>';
        actions.append(edit, remove);
        card.append(heading, track, details, actions);
        elements.booksList.appendChild(card);
    });
}

function resetBookForm() {
    elements.bookId.value = '';
    elements.bookForm.reset();
    elements.bookCurrentPage.value = '0';
    elements.bookWeeklyPageGoal.value = '0';
    elements.bookStatus.value = 'READING';
    elements.cancelBookEditButton.hidden = true;
    elements.bookFormMessage.textContent = 'Os livros ficam salvos localmente.';
    elements.bookFormMessage.className = 'settings-message';
}

function editBook(book) {
    elements.bookId.value = book.id;
    elements.bookTitle.value = book.title;
    elements.bookAuthor.value = book.author || '';
    elements.bookTotalPages.value = book.totalPages;
    elements.bookCurrentPage.value = book.currentPage;
    elements.bookWeeklyPageGoal.value = book.weeklyPageGoal;
    elements.bookStatus.value = book.status;
    elements.bookTargetDate.value = book.targetDate || '';
    elements.cancelBookEditButton.hidden = false;
    elements.bookTitle.focus();
}

async function saveBook(event) {
    event.preventDefault();
    elements.bookFormMessage.textContent = 'Salvando livro...';
    elements.bookFormMessage.className = 'settings-message';
    try {
        const id = elements.bookId.value;
        const response = await fetch(id ? `/sync/books/${id}` : '/sync/books', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: elements.bookTitle.value.trim(),
                author: elements.bookAuthor.value.trim(),
                totalPages: Number(elements.bookTotalPages.value),
                currentPage: Number(elements.bookCurrentPage.value),
                weeklyPageGoal: Number(elements.bookWeeklyPageGoal.value || 0),
                status: elements.bookStatus.value,
                targetDate: elements.bookTargetDate.value || null
            })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel salvar o livro.');
        const books = await fetchJson('/sync/books');
        renderBooks(books);
        resetBookForm();
        elements.bookFormMessage.textContent = 'Livro salvo com sucesso.';
        elements.bookFormMessage.className = 'settings-message success-text';
    } catch (error) {
        elements.bookFormMessage.textContent = error.message;
        elements.bookFormMessage.className = 'settings-message error-text';
    }
}

async function deleteBook(id) {
    if (!window.confirm('Remover este livro da sua estante?')) return;
    const response = await fetch(`/sync/books/${id}`, { method: 'DELETE' });
    const result = response.status === 204 ? null : await response.json();
    if (!response.ok) throw new Error(result?.message || 'Nao foi possivel remover o livro.');
    renderBooks(await fetchJson('/sync/books'));
}

async function reclassifySubjects() {
    elements.reclassifySubjectsButton.disabled = true;
    elements.syncMessage.textContent = 'Organizando materias, topicos, projetos e tags...';
    elements.syncMessage.className = 'muted';
    try {
        const response = await fetch('/sync/subjects/reclassify', { method: 'POST' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel organizar as materias.');
        elements.syncMessage.textContent = `${result.updatedEntries} registro${result.updatedEntries === 1 ? '' : 's'} reclassificado${result.updatedEntries === 1 ? '' : 's'}.`;
        await loadDashboard();
    } catch (error) {
        elements.syncMessage.textContent = error.message;
        elements.syncMessage.className = 'muted error-text';
    } finally {
        elements.reclassifySubjectsButton.disabled = false;
    }
}

function renderWeeks() {
    const weeks = state.weeks;
    const columnCount = state.personalNotionEnabled ? 4 : 3;
    elements.weeksCount.textContent = weeks.length;
    elements.weeksState.textContent = `${weeks.length} registro${weeks.length === 1 ? '' : 's'}`;
    if (!weeks.length) {
        setEmptyState(elements.weeksTableBody, columnCount, 'Nenhuma semana sincronizada no periodo.');
        return;
    }

    const totalMinutes = weeks.reduce((sum, week) => sum + Number(week.totalMinutes || 0), 0);
    elements.periodHours.textContent = formatHours(totalMinutes);
    elements.averageHours.textContent = formatHours(totalMinutes / weeks.length);
    elements.periodRange.textContent = `${formatDate(weeks[weeks.length - 1].weekStartDate)} a ${formatDate(weeks[0].weekEndDate)}`;
    elements.weeksTableBody.innerHTML = '';
    weeks.forEach((week) => {
        const row = document.createElement('tr');
        const values = [`${formatDate(week.weekStartDate)} - ${formatDate(week.weekEndDate)}`, formatMinutes(week.totalMinutes)];
        if (state.personalNotionEnabled) values.push(week.notionTime || '--');
        values.push(formatDateTime(week.syncedAt));
        values.forEach((value, index) => {
            const cell = document.createElement('td');
            if (index === 1) {
                const strong = document.createElement('strong');
                strong.textContent = value;
                cell.appendChild(strong);
            } else {
                cell.textContent = value;
            }
            row.appendChild(cell);
        });
        elements.weeksTableBody.appendChild(row);
    });
}

function renderHistory() {
    const history = state.history;
    elements.historyState.textContent = `${history.length} execucao${history.length === 1 ? '' : 'es'}`;
    if (!history.length) {
        elements.lastStatus.textContent = '--';
        elements.lastStatusDetail.textContent = 'Nenhum historico encontrado';
        setEmptyState(elements.historyTableBody, 5, 'Nenhuma execucao registrada.');
        return;
    }

    const latest = history[0];
    elements.lastStatus.textContent = statusLabel(latest.status);
    elements.lastStatusDetail.textContent = `${latest.triggeredBy || 'manual'} - ${formatDateTime(latest.createdAt)}`;
    elements.historyTableBody.innerHTML = '';
    history.forEach((run) => {
        const row = document.createElement('tr');
        const week = document.createElement('td');
        week.textContent = `${formatDate(run.weekStartDate)} - ${formatDate(run.weekEndDate)}`;
        const trigger = document.createElement('td');
        trigger.textContent = run.triggeredBy || '--';
        const statusCell = document.createElement('td');
        const status = document.createElement('span');
        status.className = `status status-${String(run.status || '').toLowerCase()}`;
        status.textContent = statusLabel(run.status);
        statusCell.appendChild(status);
        const total = document.createElement('td');
        total.textContent = run.totalMinutes == null ? '--' : formatMinutes(run.totalMinutes);
        const created = document.createElement('td');
        created.textContent = formatDateTime(run.createdAt);
        row.append(week, trigger, statusCell, total, created);
        elements.historyTableBody.appendChild(row);
    });
}

function formatChartLabel(label, granularity) {
    if (granularity === 'monthly') {
        const [year, month] = label.split('-');
        return `${month}/${year.slice(2)}`;
    }
    return label.length === 10 ? formatDate(label) : label;
}

function switchView(view) {
    const selectedView = viewMeta[view] ? view : 'overview';
    document.querySelectorAll('[data-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.panel !== selectedView;
    });
    document.querySelectorAll('[data-view]').forEach((button) => {
        button.classList.toggle('active', button.dataset.view === selectedView);
    });
    elements.pageTitle.textContent = viewMeta[selectedView][0];
    elements.pageSubtitle.textContent = viewMeta[selectedView][1];

    const showAnalyticsFilters = selectedView === 'overview' || selectedView === 'analytics';
    document.querySelector('#analytics-toolbar').classList.toggle('is-hidden', !showAnalyticsFilters);
    elements.analyticsMessage.classList.toggle('is-hidden', !showAnalyticsFilters);
    window.history.replaceState(null, '', `#${selectedView}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (selectedView === 'reports') loadStudyReport();
}

function updateReportDateInput() {
    const monthly = elements.reportPeriod.value === 'monthly';
    const today = new Date();
    const currentValue = elements.reportDate.value;
    elements.reportDate.type = monthly ? 'month' : 'date';
    if (monthly) {
        elements.reportDate.value = currentValue.length >= 7 ? currentValue.slice(0, 7) : `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    } else {
        elements.reportDate.value = currentValue.length === 10 ? currentValue : dateToInput(today);
    }
}

function reportRequestDate() {
    const value = elements.reportDate.value;
    return elements.reportPeriod.value === 'monthly' ? `${value}-01` : value;
}

function renderStudyReport(report) {
    elements.reportContent.hidden = false;
    elements.reportPeriodLabel.textContent = report.periodLabel;
    elements.reportComparisonLabel.textContent = report.percentageChange == null
        ? 'Sem periodo anterior com registros'
        : `${report.percentageChange > 0 ? '+' : ''}${report.percentageChange}% em relacao ao periodo anterior`;
    elements.reportTotal.textContent = formatMinutes(report.current.totalMinutes);
    elements.reportDateRange.textContent = `${formatDate(report.from)} a ${formatDate(report.to)}`;
    elements.reportPreviousTotal.textContent = formatMinutes(report.previous.totalMinutes);
    elements.reportPreviousRange.textContent = `${formatDate(report.previousFrom)} a ${formatDate(report.previousTo)}`;
    elements.reportChange.textContent = report.differenceMinutes === 0
        ? 'Sem variacao'
        : `${report.differenceMinutes > 0 ? '+' : '-'}${formatMinutes(Math.abs(report.differenceMinutes))}`;
    elements.reportChange.classList.toggle('success-text', report.differenceMinutes > 0);
    elements.reportChange.classList.toggle('error-text', report.differenceMinutes < 0);
    elements.reportActiveDays.textContent = report.current.activeDays;
    elements.reportChartTotal.textContent = formatMinutes(report.current.totalMinutes);
    renderBarChart(elements.reportDailyChart, report.current.daily, { labelFormatter: (label) => formatChartLabel(label, 'daily') });
    renderBarChart(elements.reportSubjectChart, report.current.subjects, { horizontal: true, limit: 8 });
    elements.reportShareSummary.textContent = report.shareSummary;
    elements.reportStatus.textContent = 'Relatorio atualizado.';
}

async function loadStudyReport() {
    if (!elements.reportDate.value) updateReportDateInput();
    const params = new URLSearchParams({ period: elements.reportPeriod.value, date: reportRequestDate() });
    elements.reportStatus.textContent = 'Gerando relatorio...';
    elements.reportApplyButton.disabled = true;
    try {
        const report = await fetchJson(`/sync/reports?${params}`);
        renderStudyReport(report);
    } catch (error) {
        elements.reportStatus.textContent = error.message;
    } finally {
        elements.reportApplyButton.disabled = false;
    }
}

async function copyReportSummary() {
    try {
        await navigator.clipboard.writeText(elements.reportShareSummary.textContent);
        elements.reportStatus.textContent = 'Resumo copiado.';
    } catch {
        elements.reportStatus.textContent = 'Nao foi possivel copiar o resumo neste navegador.';
    }
}

function renderBarChart(container, points, options = {}) {
    container.innerHTML = '';
    const orderedPoints = options.horizontal
        ? [...points].sort((first, second) => second.totalMinutes - first.totalMinutes)
        : points;
    const visiblePoints = options.limit ? orderedPoints.slice(0, options.limit) : orderedPoints;
    const max = Math.max(...visiblePoints.map((point) => point.totalMinutes), 0);
    if (!visiblePoints.length || max === 0) {
        const empty = document.createElement('p');
        empty.className = 'chart-empty';
        empty.textContent = 'Sem registros para este periodo.';
        container.appendChild(empty);
        return;
    }

    visiblePoints.forEach((point) => {
        const item = document.createElement('div');
        item.className = 'bar-item';
        item.title = `${point.label}: ${formatMinutes(point.totalMinutes)}`;
        const track = document.createElement('div');
        track.className = 'bar-track';
        const fill = document.createElement('div');
        fill.className = 'bar-fill';
        const percentage = point.totalMinutes > 0 ? Math.max((point.totalMinutes / max) * 100, 4) : 0;
        fill.style.setProperty('--bar-size', `${percentage}%`);
        track.appendChild(fill);
        const label = document.createElement('span');
        label.className = 'bar-label';
        label.textContent = options.labelFormatter ? options.labelFormatter(point.label) : point.label;
        const value = document.createElement('span');
        value.className = 'bar-value';
        value.textContent = formatHours(point.totalMinutes);
        if (options.horizontal) item.append(label, track, value);
        else item.append(track, label, value);
        container.appendChild(item);
    });
}

function renderAnalytics(analytics) {
    state.analytics = analytics;
    elements.analyticsTotal.textContent = formatHours(analytics.totalMinutes);
    elements.analyticsAverage.textContent = formatMinutes(analytics.averageDailyMinutes);
    elements.analyticsActiveDays.textContent = analytics.activeDays;
    elements.analyticsRange.textContent = `${formatDate(analytics.from)} a ${formatDate(analytics.to)}`;
    elements.analyticsTopSubject.textContent = analytics.topSubject.label;
    elements.analyticsTopSubjectDetail.textContent = formatMinutes(analytics.topSubject.totalMinutes);
    elements.analyticsMostDay.textContent = analytics.mostStudiedDay.label;
    elements.analyticsMostDayDetail.textContent = formatMinutes(analytics.mostStudiedDay.totalMinutes);
    elements.analyticsLeastDay.textContent = analytics.leastStudiedDay.label;
    elements.analyticsLeastDayDetail.textContent = formatMinutes(analytics.leastStudiedDay.totalMinutes);
    elements.analyticsPeakHour.textContent = analytics.peakStudyHour.label;
    elements.analyticsPeakHourDetail.textContent = formatMinutes(analytics.peakStudyHour.totalMinutes);

    const granularity = elements.analyticsGranularity.value;
    const title = { daily: 'Horas por dia', weekly: 'Horas por semana', monthly: 'Horas por mes' }[granularity];
    elements.trendChartTitle.textContent = title;
    elements.trendChartTotal.textContent = formatHours(analytics.totalMinutes);
    renderBarChart(elements.trendChart, analytics[granularity], { labelFormatter: (label) => formatChartLabel(label, granularity) });
    renderBarChart(elements.weekdayChart, analytics.weekday);
    renderBarChart(elements.hourChart, analytics.hourly, { labelFormatter: (label) => label.slice(0, 3) });
    renderBarChart(elements.subjectChart, analytics.subjects, { horizontal: true, limit: 8 });
    elements.analyticsState.textContent = `${analytics.activeDays} dia${analytics.activeDays === 1 ? '' : 's'} com estudo`;
}

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Falha ao consultar ${url}`);
    return response.json();
}

function analyticsUrl() {
    const params = new URLSearchParams({ from: elements.analyticsFrom.value, to: elements.analyticsTo.value });
    return `/sync/analytics?${params}`;
}

function renderSubjectGoalOptions(subjects) {
    elements.subjectGoalOptions.replaceChildren(...subjects.map((subject) => {
        const option = document.createElement('option');
        option.value = subject.name;
        option.label = `${subject.category}: ${subject.name}`;
        return option;
    }));
}

async function loadDashboard() {
    elements.lastRefresh.textContent = 'Atualizando...';
    elements.weeksState.textContent = 'Carregando...';
    elements.historyState.textContent = 'Carregando...';
    elements.settingsState.textContent = 'Verificando...';
    elements.analyticsState.textContent = 'Carregando...';
    try {
        const [weeks, history, settings, diagnostics, automaticSync, backupSettings, books, analytics, goals, goalProgress, subjectGoals, knownSubjects] = await Promise.all([
            fetchJson('/sync/weeks'),
            fetchJson('/sync/history'),
            fetchJson('/sync/settings'),
            fetchJson('/sync/diagnostics'),
            fetchJson('/sync/settings/automatic-sync'),
            fetchJson('/sync/settings/backups'),
            fetchJson('/sync/books'),
            fetchJson(analyticsUrl()),
            fetchJson('/sync/goals'),
            fetchJson('/sync/goals/progress'),
            fetchJson('/sync/goals/subjects'),
            fetchJson('/sync/subjects')
        ]);
        state.weeks = weeks;
        state.history = history;
        state.knownSubjects = knownSubjects;
        renderSettings(settings, true);
        renderDiagnostics(diagnostics);
        renderAutomaticSync(automaticSync);
        renderBackupSettings(backupSettings);
        renderBooks(books);
        renderGoalsSettings(goals);
        renderGoals(goalProgress);
        renderSubjectGoals(subjectGoals);
        renderSubjectGoalOptions(knownSubjects);
        renderWeeks();
        renderHistory();
        renderAnalytics(analytics);
        elements.analyticsMessage.classList.remove('error-text');
        elements.lastRefresh.textContent = `Atualizado as ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    } catch (error) {
        elements.weeksState.textContent = 'Indisponivel';
        elements.historyState.textContent = 'Indisponivel';
        elements.settingsState.textContent = 'Indisponivel';
        elements.analyticsState.textContent = 'Indisponivel';
        setEmptyState(elements.weeksTableBody, state.personalNotionEnabled ? 4 : 3, 'Nao foi possivel carregar os registros.', true);
        setEmptyState(elements.historyTableBody, 5, 'Nao foi possivel carregar o historico.', true);
        elements.analyticsMessage.textContent = 'Nao foi possivel carregar os analytics para o periodo selecionado.';
        elements.analyticsMessage.classList.add('error-text');
        elements.syncMessage.textContent = 'Verifique se a aplicacao e o banco estao em execucao.';
        elements.syncMessage.className = 'muted error-text';
        elements.lastRefresh.textContent = 'Falha na atualizacao';
    }
}

async function saveGoals(event) {
    event.preventDefault();
    elements.saveGoalsButton.disabled = true;
    elements.goalsSettingsMessage.textContent = 'Salvando metas...';
    elements.goalsSettingsMessage.className = 'muted settings-message';
    try {
        const dailyHours = Number(elements.dailyGoalHours.value || 0);
        const weeklyHours = Number(elements.weeklyGoalHours.value || 0);
        const response = await fetch('/sync/goals', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                dailyMinutes: Math.round(dailyHours * 60),
                weeklyMinutes: Math.round(weeklyHours * 60)
            })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel salvar as metas.');
        renderGoalsSettings(result);
        renderGoals(await fetchJson('/sync/goals/progress'));
        elements.goalsSettingsMessage.textContent = 'Metas salvas com sucesso.';
        elements.goalsSettingsMessage.className = 'muted settings-message success-text';
    } catch (error) {
        elements.goalsSettingsMessage.textContent = error.message;
        elements.goalsSettingsMessage.className = 'muted settings-message error-text';
    } finally {
        elements.saveGoalsButton.disabled = false;
    }
}

async function saveSubjectGoal(event) {
    event.preventDefault();
    elements.subjectGoalMessage.textContent = 'Salvando meta por materia...';
    elements.subjectGoalMessage.className = 'muted settings-message';
    try {
        const subject = elements.subjectGoalName.value.trim();
        const weeklyHours = Number(elements.subjectGoalHours.value || 0);
        const response = await fetch('/sync/goals/subjects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject, weeklyMinutes: Math.round(weeklyHours * 60) })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel salvar a meta por materia.');
        renderSubjectGoals(result);
        elements.subjectGoalName.value = '';
        elements.subjectGoalHours.value = '';
        elements.subjectGoalMessage.textContent = 'Meta por materia salva com sucesso.';
        elements.subjectGoalMessage.className = 'muted settings-message success-text';
    } catch (error) {
        elements.subjectGoalMessage.textContent = error.message;
        elements.subjectGoalMessage.className = 'muted settings-message error-text';
    }
}

async function deleteSubjectGoal(goalId) {
    const response = await fetch(`/sync/goals/subjects/${goalId}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Nao foi possivel remover a meta por materia.');
    renderSubjectGoals(await fetchJson('/sync/goals/subjects'));
    elements.subjectGoalMessage.textContent = 'Meta por materia removida.';
    elements.subjectGoalMessage.className = 'muted settings-message success-text';
}

function downloadFile(url) {
    const link = document.createElement('a');
    link.href = url;
    link.download = '';
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function showBackupMessage(message, isError = false) {
    elements.backupMessage.textContent = message;
    elements.backupMessage.className = `settings-message${isError ? ' error-text' : ' success-text'}`;
}

async function restoreBackup(event) {
    const [file] = event.target.files;
    if (!file) return;

    try {
        const backup = JSON.parse(await file.text());
        const confirmed = window.confirm('Restaurar este backup substitui todos os estudos, metas e historico locais. Deseja continuar?');
        if (!confirmed) return;

        elements.restoreBackupButton.disabled = true;
        showBackupMessage('Restaurando backup...');
        const response = await fetch('/sync/backup/restore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(backup)
        });
        if (!response.ok) {
            const result = await response.json().catch(() => ({}));
            throw new Error(result.message || 'Nao foi possivel restaurar o backup.');
        }
        await loadDashboard();
        showBackupMessage('Backup restaurado com sucesso.');
    } catch (error) {
        showBackupMessage(error.message, true);
    } finally {
        elements.restoreBackupButton.disabled = false;
        elements.restoreBackupInput.value = '';
    }
}

async function saveSettings(event) {
    event.preventDefault();
    elements.saveSettingsButton.disabled = true;
    elements.settingsMessage.textContent = 'Salvando integracoes...';
    elements.settingsMessage.className = 'muted settings-message';
    try {
        const clockifyApiKey = elements.clockifyApiKey.value.trim();
        const notionApiKey = elements.notionApiKey.value.trim();
        const notionDataSourceId = elements.notionDataSourceId.value.trim();
        const notionDateProperty = elements.notionDateProperty.value.trim();
        const notionHoursProperty = elements.notionHoursProperty.value.trim();
        if (!clockifyApiKey && !notionApiKey && !notionDataSourceId && !notionDateProperty && !notionHoursProperty) {
            throw new Error('Informe ao menos uma configuracao para atualizar as integracoes.');
        }

        let settings;
        if (clockifyApiKey) settings = await connectClockify(clockifyApiKey);
        if (notionApiKey || notionDataSourceId || notionDateProperty || notionHoursProperty) {
            const response = await fetch('/sync/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notionApiKey, notionDataSourceId, notionDateProperty, notionHoursProperty })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Nao foi possivel salvar a chave do Notion.');
            settings = result;
        }
        renderSettings(settings);
        elements.clockifyApiKey.value = '';
        elements.notionApiKey.value = '';
        elements.notionDataSourceId.value = '';
        elements.notionDateProperty.value = '';
        elements.notionHoursProperty.value = '';
        elements.settingsMessage.textContent = 'Integracoes atualizadas com sucesso.';
        elements.clockifyTestMessage.textContent = '';
    } catch (error) {
        elements.settingsMessage.textContent = error.message;
        elements.settingsMessage.className = 'muted settings-message error-text';
    } finally {
        elements.saveSettingsButton.disabled = false;
    }
}

async function connectClockify(apiKey) {
    const response = await fetch('/sync/settings/connect-clockify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Nao foi possivel conectar ao Clockify.');
    return result;
}

async function saveAutomaticSync(event) {
    event.preventDefault();
    elements.saveAutomaticSyncButton.disabled = true;
    elements.automaticSyncMessage.textContent = 'Salvando automacao...';
    elements.automaticSyncMessage.className = 'settings-message';
    try {
        const response = await fetch('/sync/settings/automatic-sync', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                enabled: elements.automaticSyncEnabled.checked,
                syncOnStartup: elements.automaticSyncOnStartup.checked,
                dayOfWeek: elements.automaticSyncDay.value,
                time: elements.automaticSyncTime.value
            })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel salvar a automacao.');
        renderAutomaticSync(result);
        elements.automaticSyncMessage.textContent = 'Automacao atualizada com sucesso.';
        elements.automaticSyncMessage.className = 'settings-message success-text';
    } catch (error) {
        elements.automaticSyncMessage.textContent = error.message;
        elements.automaticSyncMessage.className = 'settings-message error-text';
    } finally {
        elements.saveAutomaticSyncButton.disabled = false;
    }
}

async function saveBackupSettings(event) {
    event.preventDefault();
    elements.saveBackupSettingsButton.disabled = true;
    elements.backupMessage.textContent = 'Salvando configuracao de backup...';
    elements.backupMessage.className = 'settings-message';
    try {
        const response = await fetch('/sync/settings/backups', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                enabled: elements.automaticBackupEnabled.checked,
                time: elements.automaticBackupTime.value,
                retention: Number(elements.automaticBackupRetention.value)
            })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel salvar o backup automatico.');
        renderBackupSettings(result);
        elements.backupMessage.textContent = 'Configuracao de backup atualizada com sucesso.';
        elements.backupMessage.className = 'settings-message success-text';
    } catch (error) {
        elements.backupMessage.textContent = error.message;
        elements.backupMessage.className = 'settings-message error-text';
    } finally {
        elements.saveBackupSettingsButton.disabled = false;
    }
}

async function createBackupNow() {
    elements.createBackupNowButton.disabled = true;
    elements.backupMessage.textContent = 'Criando backup local...';
    elements.backupMessage.className = 'settings-message';
    try {
        const response = await fetch('/sync/backup/automatic', { method: 'POST' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel criar o backup.');
        const settings = await fetchJson('/sync/settings/backups');
        renderBackupSettings(settings);
        elements.backupMessage.textContent = `Backup criado: ${result.fileName}`;
        elements.backupMessage.className = 'settings-message success-text';
    } catch (error) {
        elements.backupMessage.textContent = error.message;
        elements.backupMessage.className = 'settings-message error-text';
    } finally {
        elements.createBackupNowButton.disabled = false;
    }
}

async function completeSetup(event) {
    event.preventDefault();
    elements.setupConnectButton.disabled = true;
    elements.setupMessage.textContent = 'Validando a chave e localizando seu workspace...';
    elements.setupMessage.className = 'settings-message';
    try {
        const settings = await connectClockify(elements.setupClockifyApiKey.value.trim());
        renderSettings(settings);
        elements.setupConnectStep.hidden = true;
        elements.setupSuccessStep.hidden = false;
    } catch (error) {
        elements.setupMessage.textContent = error.message;
        elements.setupMessage.className = 'settings-message error-text';
    } finally {
        elements.setupConnectButton.disabled = false;
    }
}

async function testClockifyConnection() {
    elements.testClockifyButton.disabled = true;
    elements.clockifyTestMessage.textContent = 'Validando conexao com o Clockify...';
    elements.clockifyTestMessage.className = 'muted settings-message';
    try {
        const response = await fetch('/sync/settings/test-clockify', { method: 'POST' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel validar a conexao.');
        elements.clockifyTestMessage.textContent = result.message;
        elements.clockifyTestMessage.className = 'muted settings-message success-text';
    } catch (error) {
        elements.clockifyTestMessage.textContent = error.message;
        elements.clockifyTestMessage.className = 'muted settings-message error-text';
    } finally {
        elements.testClockifyButton.disabled = false;
    }
}

function setSyncBusy(busy) {
    [elements.importAllButton, elements.importAnalyticsButton, elements.previousWeekButton,
        elements.currentWeekButton, elements.refreshButton].forEach((button) => { button.disabled = busy; });
}

async function importAllHistory() {
    setSyncBusy(true);
    elements.importAllButton.setAttribute('aria-busy', 'true');
    elements.importAllLabel.textContent = 'Importando...';
    elements.syncMessage.textContent = 'Importando todo o historico do Clockify. Aguarde...';
    elements.syncMessage.className = 'muted';
    try {
        const response = await fetch('/sync/import/all', { method: 'POST' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel importar o historico.');
        const processed = result.createdEntries + result.updatedEntries;
        if (processed > 0) {
            elements.analyticsFrom.value = result.from;
            elements.analyticsTo.value = result.to;
            document.querySelectorAll('.filter-button').forEach((button) => button.classList.remove('active'));
            elements.syncMessage.textContent = `Historico importado: ${processed} registros, ${result.createdEntries} novos e ${result.updatedEntries} atualizados. Total: ${formatMinutes(result.totalMinutes)} desde ${formatDate(result.from)}.`;
        } else {
            elements.syncMessage.textContent = 'Nenhum registro finalizado encontrado no Clockify.';
        }
        await loadDashboard();
    } catch (error) {
        elements.syncMessage.textContent = error.message;
        elements.syncMessage.className = 'muted error-text';
    } finally {
        elements.importAllLabel.textContent = 'Importar tudo';
        elements.importAllButton.setAttribute('aria-busy', 'false');
        setSyncBusy(false);
    }
}

async function importAnalyticsPeriod() {
    setSyncBusy(true);
    const startedAt = performance.now();
    elements.analyticsMessage.textContent = 'Consultando registros do Clockify...';
    elements.analyticsMessage.classList.remove('error-text');
    try {
        const params = new URLSearchParams({ from: elements.analyticsFrom.value, to: elements.analyticsTo.value });
        const response = await fetch(`/sync/import?${params}`, { method: 'POST' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Nao foi possivel importar o periodo.');
        const elapsedSeconds = Math.max(1, Math.round((performance.now() - startedAt) / 1000));
        const processed = result.createdEntries + result.updatedEntries;
        elements.analyticsMessage.textContent = `${processed} registro${processed === 1 ? '' : 's'} processado${processed === 1 ? '' : 's'} em ${elapsedSeconds}s: ${result.createdEntries} novo${result.createdEntries === 1 ? '' : 's'}, ${result.updatedEntries} atualizado${result.updatedEntries === 1 ? '' : 's'} e ${result.skippedEntries} ignorado${result.skippedEntries === 1 ? '' : 's'}. Total: ${formatMinutes(result.totalMinutes)}.`;
        await loadDashboard();
    } catch (error) {
        elements.analyticsMessage.textContent = error.message;
        elements.analyticsMessage.classList.add('error-text');
    } finally {
        setSyncBusy(false);
    }
}

async function runSync(url, label) {
    setSyncBusy(true);
    elements.syncMessage.textContent = `${label} em andamento...`;
    elements.syncMessage.className = 'muted';
    try {
        const response = await fetch(url, { method: 'POST' });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'A sincronizacao falhou.');
        elements.syncMessage.textContent = state.personalNotionEnabled
            ? (result.notionUpdated
                ? `Notion pessoal atualizado com sucesso: ${result.syncedTime || '--'}.`
                : `Semana salva na dashboard: ${result.syncedTime || '--'}. O Notion pessoal nao esta configurado.`)
            : `Semana sincronizada com sucesso: ${result.syncedTime || '--'}.`;
        await loadDashboard();
    } catch (error) {
        elements.syncMessage.textContent = error.message;
        elements.syncMessage.className = 'muted error-text';
    } finally {
        setSyncBusy(false);
    }
}

async function shutdownApplication() {
    if (!window.confirm('Deseja desligar o Study Sync agora?')) {
        return;
    }

    elements.shutdownButton.disabled = true;
    elements.shutdownButton.title = 'Desligando...';
    try {
        const response = await fetch('/sync/shutdown', { method: 'POST' });
        if (!response.ok) {
            throw new Error('Nao foi possivel desligar o Study Sync.');
        }
        elements.lastRefresh.textContent = 'Study Sync desligado';
        document.title = 'Study Sync desligado';
    } catch (error) {
        elements.shutdownButton.disabled = false;
        elements.shutdownButton.title = 'Desligar Study Sync';
        window.alert(error.message);
    }
}

function applyQuickFilter(days, button) {
    const end = new Date();
    const start = new Date(end);
    start.setDate(end.getDate() - (days - 1));
    elements.analyticsFrom.value = dateToInput(start);
    elements.analyticsTo.value = dateToInput(end);
    document.querySelectorAll('.filter-button').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    loadDashboard();
}

function appendAssistantMessage(text, role) {
    const message = document.createElement('div');
    message.className = `assistant-message assistant-message-${role}`;
    message.textContent = text;
    elements.assistantMessages.appendChild(message);
    elements.assistantMessages.scrollTop = elements.assistantMessages.scrollHeight;
}

async function askAssistant(question) {
    const cleanQuestion = question.trim();
    if (!cleanQuestion) return;
    appendAssistantMessage(cleanQuestion, 'user');
    elements.assistantQuestion.value = '';
    elements.assistantStatus.textContent = 'Consultando seus dados locais...';
    document.querySelectorAll('[data-assistant-question], #assistant-send').forEach((button) => { button.disabled = true; });
    try {
        const response = await fetch('/sync/assistant/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: cleanQuestion })
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || 'Nao foi possivel consultar o assistente.');
        appendAssistantMessage(payload.answer, 'bot');
        const suggestions = document.querySelector('#assistant-suggestions');
        suggestions.replaceChildren();
        (payload.suggestions || []).forEach((suggestion) => {
            const button = document.createElement('button');
            button.className = 'filter-button';
            button.type = 'button';
            button.dataset.assistantQuestion = suggestion;
            button.textContent = suggestion;
            suggestions.appendChild(button);
        });
        elements.assistantStatus.textContent = 'Resposta gerada localmente a partir dos dados do Study Sync.';
    } catch (error) {
        appendAssistantMessage(error.message, 'bot');
        elements.assistantStatus.textContent = 'Nao foi possivel obter uma resposta.';
    } finally {
        document.querySelectorAll('[data-assistant-question], #assistant-send').forEach((button) => { button.disabled = false; });
        elements.assistantQuestion.focus();
    }
}

function escapeHtml(text) {
    return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatInlineCoachMarkdown(line) {
    return escapeHtml(line)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function renderCoachFormattedBody(container, rawText) {
    const blocks = String(rawText || '').trim().split(/\n{2,}/);
    blocks.forEach((block) => {
        const lines = block.split('\n').map((line) => line.trimEnd()).filter((line) => line.trim().length > 0);
        if (!lines.length) return;
        const isList = lines.every((line) => /^([-*•]|\d+\.)\s+/.test(line.trim()));
        if (isList) {
            const list = document.createElement('ul');
            lines.forEach((line) => {
                const li = document.createElement('li');
                li.innerHTML = formatInlineCoachMarkdown(line.trim().replace(/^([-*•]|\d+\.)\s+/, ''));
                list.appendChild(li);
            });
            container.appendChild(list);
            return;
        }
        const paragraph = document.createElement('p');
        paragraph.innerHTML = lines.map((line) => formatInlineCoachMarkdown(line)).join('<br>');
        container.appendChild(paragraph);
    });
}

function appendCoachMessage(text, role, meta = null, isError = false) {
    const bubble = document.createElement('div');
    bubble.className = `coach-message coach-message-${role}${isError ? ' coach-message-error' : ''}`;
    const body = document.createElement('div');
    body.className = 'coach-message-body';
    if (role === 'bot' && !isError) {
        renderCoachFormattedBody(body, text);
    } else {
        body.textContent = text;
    }
    bubble.appendChild(body);

    if (meta && meta.totalTokenCount != null) {
        const metaRow = document.createElement('div');
        metaRow.className = 'coach-message-meta';
        metaRow.textContent = `Tokens: ${meta.totalTokenCount} (prompt ${meta.promptTokenCount} + resp. ${meta.candidatesTokenCount}) · ${meta.model}`;
        bubble.appendChild(metaRow);
    }

    elements.coachMessages.appendChild(bubble);
    elements.coachMessages.scrollTop = elements.coachMessages.scrollHeight;
}

function updateCoachTokenSummary() {
    if (coachState.sessionTokens <= 0) {
        elements.coachTokenSummary.textContent = 'Tokens: 0';
        return;
    }
    elements.coachTokenSummary.textContent = `Ultima: ${coachState.lastTokens} | Sessao: ${coachState.sessionTokens} tokens`;
}

function setCoachBusy(busy) {
    coachState.busy = busy;
    elements.coachSendButton.disabled = busy;
    elements.coachInput.disabled = busy;
    elements.coachSuggestions.querySelectorAll('.coach-chip').forEach((chip) => {
        chip.disabled = busy;
    });
}

async function loadCoachStatus() {
    if (coachState.statusLoaded) return;
    try {
        const status = await fetchJson('/api/v1/coach/status');
        coachState.statusLoaded = true;
        coachState.model = status.model || 'gemini-2.5-flash';
        elements.coachModelBadge.textContent = status.configured
            ? `${coachState.model} · sob demanda`
            : `${coachState.model} · chave GEMINI_API_KEY pendente`;
    } catch {
        elements.coachModelBadge.textContent = 'Gemini · sob demanda';
    }
}

function openCoachDrawer() {
    coachState.open = true;
    elements.coachBackdrop.hidden = false;
    elements.coachDrawer.hidden = false;
    elements.coachToggleButton.setAttribute('aria-expanded', 'true');
    loadCoachStatus();
    window.setTimeout(() => elements.coachInput.focus(), 0);
}

function closeCoachDrawer() {
    coachState.open = false;
    elements.coachBackdrop.hidden = true;
    elements.coachDrawer.hidden = true;
    elements.coachToggleButton.setAttribute('aria-expanded', 'false');
}

function clearCoachConversation() {
    coachState.history = [];
    elements.coachMessages.replaceChildren();
    appendCoachMessage(
        'Conversa limpa. O snapshot mais recente sera enviado na sua proxima pergunta.',
        'bot'
    );
    elements.coachStatus.textContent = 'Pronto · sob demanda';
}

async function sendCoachMessage(rawMessage) {
    const cleanMessage = rawMessage.trim();
    if (!cleanMessage || coachState.busy) return;
    if (!coachState.open) openCoachDrawer();

    appendCoachMessage(cleanMessage, 'user');
    elements.coachInput.value = '';
    setCoachBusy(true);
    elements.coachStatus.textContent = 'Analisando snapshot e consultando Gemini...';

    const historyToSend = coachState.history.slice(-16);

    try {
        const response = await fetch('/api/v1/coach/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: cleanMessage,
                history: historyToSend
            })
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.message || 'Nao foi possivel consultar o Copiloto de Estudos.');
        }

        coachState.history.push({ role: 'user', text: cleanMessage });
        coachState.history.push({ role: 'model', text: payload.reply });
        if (coachState.history.length > 16) {
            coachState.history = coachState.history.slice(-16);
        }

        coachState.lastTokens = Number(payload.totalTokenCount || 0);
        coachState.sessionTokens += coachState.lastTokens;
        coachState.model = payload.model || coachState.model;

        appendCoachMessage(payload.reply, 'bot', payload);
        updateCoachTokenSummary();
        elements.coachStatus.textContent = `Respondido por ${coachState.model}`;
    } catch (error) {
        appendCoachMessage(error.message, 'bot', null, true);
        elements.coachStatus.textContent = 'Falha ao consultar o Copiloto.';
    } finally {
        setCoachBusy(false);
        elements.coachInput.focus();
    }
}

initializeAnalyticsFilters();
document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
elements.reportPeriod.addEventListener('change', updateReportDateInput);
elements.reportApplyButton.addEventListener('click', loadStudyReport);
elements.reportCsvButton.addEventListener('click', () => {
    const params = new URLSearchParams({ period: elements.reportPeriod.value, date: reportRequestDate() });
    downloadFile(`/sync/reports.csv?${params}`);
});
elements.reportPdfButton.addEventListener('click', () => window.print());
elements.reportCopyButton.addEventListener('click', copyReportSummary);
elements.assistantForm.addEventListener('submit', (event) => {
    event.preventDefault();
    askAssistant(elements.assistantQuestion.value);
});
document.querySelector('#assistant-suggestions').addEventListener('click', (event) => {
    const button = event.target.closest('[data-assistant-question]');
    if (button) askAssistant(button.dataset.assistantQuestion);
});
elements.assistantClear.addEventListener('click', () => {
    elements.assistantMessages.replaceChildren();
    appendAssistantMessage('Conversa limpa. O que voce quer saber?', 'bot');
    elements.assistantStatus.textContent = 'As respostas usam os dados salvos no Study Sync.';
});
elements.coachToggleButton.addEventListener('click', () => {
    if (coachState.open) closeCoachDrawer();
    else openCoachDrawer();
});
elements.coachCloseButton.addEventListener('click', closeCoachDrawer);
elements.coachBackdrop.addEventListener('click', closeCoachDrawer);
elements.coachClearButton.addEventListener('click', clearCoachConversation);
elements.coachSuggestions.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-coach-prompt]');
    if (chip) sendCoachMessage(chip.dataset.coachPrompt);
});
elements.coachForm.addEventListener('submit', (event) => {
    event.preventDefault();
    sendCoachMessage(elements.coachInput.value);
});
elements.coachInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendCoachMessage(elements.coachInput.value);
    }
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && coachState.open) {
        closeCoachDrawer();
    }
});
elements.refreshButton.addEventListener('click', loadDashboard);
elements.shutdownButton.addEventListener('click', shutdownApplication);
elements.settingsForm.addEventListener('submit', saveSettings);
elements.automaticSyncForm.addEventListener('submit', saveAutomaticSync);
elements.backupSettingsForm.addEventListener('submit', saveBackupSettings);
elements.createBackupNowButton.addEventListener('click', createBackupNow);
elements.bookForm.addEventListener('submit', saveBook);
elements.cancelBookEditButton.addEventListener('click', resetBookForm);
elements.booksList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-book-action]');
    if (!button) return;
    const book = state.books.find((item) => String(item.id) === button.dataset.bookId);
    if (!book) return;
    if (button.dataset.bookAction === 'edit') editBook(book);
    if (button.dataset.bookAction === 'delete') deleteBook(book.id).catch((error) => {
        elements.bookFormMessage.textContent = error.message;
        elements.bookFormMessage.className = 'settings-message error-text';
    });
});
elements.setupForm.addEventListener('submit', completeSetup);
elements.setupFinishButton.addEventListener('click', () => {
    closeSetup();
    switchView('overview');
    loadDashboard();
});
document.querySelectorAll('[data-open-setup]').forEach((button) => button.addEventListener('click', showSetup));
elements.goalsForm.addEventListener('submit', saveGoals);
elements.subjectGoalsForm.addEventListener('submit', saveSubjectGoal);
elements.subjectGoalsList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-goal-id]');
    if (button) deleteSubjectGoal(button.dataset.goalId).catch((error) => {
        elements.goalsMessage.textContent = error.message;
        elements.goalsMessage.className = 'goals-message error-text';
    });
});
elements.settingsSubjectGoalsList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-goal-id]');
    if (button) deleteSubjectGoal(button.dataset.goalId).catch((error) => {
        elements.subjectGoalMessage.textContent = error.message;
        elements.subjectGoalMessage.className = 'muted settings-message error-text';
    });
});
elements.testClockifyButton.addEventListener('click', testClockifyConnection);
elements.downloadBackupButton.addEventListener('click', () => downloadFile('/sync/backup'));
elements.exportEntriesButton.addEventListener('click', () => downloadFile('/sync/export/study-entries.csv'));
elements.restoreBackupButton.addEventListener('click', () => elements.restoreBackupInput.click());
elements.restoreBackupInput.addEventListener('change', restoreBackup);
elements.applyAnalyticsButton.addEventListener('click', loadDashboard);
elements.analyticsGranularity.addEventListener('change', () => state.analytics && renderAnalytics(state.analytics));
elements.importAnalyticsButton.addEventListener('click', importAnalyticsPeriod);
elements.importAllButton.addEventListener('click', importAllHistory);
elements.reclassifySubjectsButton.addEventListener('click', reclassifySubjects);
document.querySelectorAll('.filter-button').forEach((button) => button.addEventListener('click', () => applyQuickFilter(Number(button.dataset.days), button)));
elements.previousWeekButton.addEventListener('click', () => runSync('/sync/previous-week', 'Sincronizacao da semana anterior'));
elements.currentWeekButton.addEventListener('click', () => runSync('/sync/current-week', 'Sincronizacao da semana atual'));
switchView(window.location.hash.slice(1));
loadDashboard();
