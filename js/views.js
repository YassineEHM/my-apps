/* ==========================================================================
   FOCUSGRID — ALL 7 MODULE VIEW RENDERERS
   Dashboard, Projects, Study, French Learning, AI Daily Planner, AI Assistant, Progress
   ========================================================================== */

function renderKpiTile({ key, label, value, caption, tone, iconName, isActive, onClickAttr }) {
  return `
    <button type="button" class="kpi-tile ${isActive ? 'is-active-filter' : ''}" data-tone="${tone}" ${onClickAttr || ''} aria-pressed="${isActive ? 'true' : 'false'}">
      ${isActive ? '<span class="kpi-ribbon">Active filter</span>' : ''}
      <span class="kpi-icon-box is-${tone}">${icon(iconName, 19)}</span>
      <span class="kpi-label">${escapeHtml(label)}</span>
      <span class="kpi-value">${escapeHtml(value)}</span>
      <span class="kpi-caption">${escapeHtml(caption)}</span>
    </button>
  `;
}

function renderTaskCard(task, compact) {
  const sm = statusMeta(task.status);
  const pm = priorityMeta(task.priority);
  const isDone = task.status === 'completed';
  const isOverdue = task.status === 'overdue';
  const timerClass = isDone ? 'is-done' : (isOverdue ? 'is-overdue' : (task.elapsedSec > 18 * 3600 ? 'is-warning' : ''));
  const timerText = isDone ? 'completed' : (isOverdue ? escapeHtml(task.dueLabel) : formatDuration(task.elapsedSec));

  return `
    <article class="item-card status-${escapeHtml(task.status)}" data-task-id="${escapeHtml(task.id)}">
      <div class="card-top-row">
        <div class="card-badges">
          <span class="badge ${sm.badgeClass}">${icon(sm.icon, 12)} ${escapeHtml(sm.label)}</span>
          <span class="badge ${pm.badgeClass}">${escapeHtml(pm.shortLabel)}</span>
        </div>
        <span class="card-code">#${escapeHtml(task.id)}</span>
      </div>

      <h3 class="card-title" data-action="open-task" data-id="${escapeHtml(task.id)}">${escapeHtml(task.title)}</h3>

      <div class="card-body-meta">
        <div class="meta-line">
          <span class="${sm.iconColor}">${icon('layers', 13)}</span>
          <span>${escapeHtml(task.module)}</span>
        </div>
        <div class="meta-line is-muted">
          <span class="${sm.iconColor}">${icon('pin', 13)}</span>
          <span>${escapeHtml(task.context)}</span>
        </div>

        ${!compact ? `
        <div class="card-stamp-wrap">
          <div class="status-stamp ${sm.stampClass}">
            ${icon(sm.icon, 14)}
            <span>${escapeHtml(sm.stamp)}</span>
          </div>
        </div>` : ''}
      </div>

      ${task.progress > 0 && task.progress < 100 ? `
      <div class="progress-wrap">
        <div class="progress-head">
          <span>Progress</span>
          <span class="mono" style="color:#cbd5e1;font-weight:600;">${task.progress}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${sm.progressColor}" style="width:${task.progress}%"></div>
        </div>
      </div>` : ''}

      <div class="card-footer-meta">
        <div class="card-tags-left">
          ${icon('users', 13)}
          <span class="card-owner-text">${escapeHtml(task.owner)}</span>
          <span class="mini-pill">${escapeHtml(task.tagExtra)}</span>
          <span class="mini-pill is-you">${escapeHtml(task.tagRole)}</span>
        </div>
        <span class="card-timer ${timerClass}" data-timer-id="${escapeHtml(task.id)}">
          ${!isDone ? icon('clock', 12) : ''}
          <span>${timerText}</span>
        </span>
      </div>

      <button type="button" class="btn btn-card-open" data-action="open-task" data-id="${escapeHtml(task.id)}">
        ${icon('arrowRight', 13)} Open
      </button>
    </article>
  `;
}

/* --------------------------------------------------------------------------
   1. DASHBOARD VIEW
   -------------------------------------------------------------------------- */
function renderDashboardView(state, searchQuery) {
  const activeCount = state.tasks.filter(t => t.status === 'active').length;
  const inProgCount = state.tasks.filter(t => t.status === 'in-progress').length;
  const overdueCount = state.tasks.filter(t => t.status === 'overdue').length;
  const doneCount = state.tasks.filter(t => t.status === 'completed').length;
  const focusCount = state.tasks.filter(t => t.todayFocus).length;
  const aiCount = state.tasks.filter(t => t.status === 'ai-recommended').length;

  const filter = state.dashboardFilter;
  let filtered = state.tasks.slice();
  if (filter === 'active') filtered = filtered.filter(t => t.status === 'active');
  else if (filter === 'in-progress') filtered = filtered.filter(t => t.status === 'in-progress');
  else if (filter === 'overdue') filtered = filtered.filter(t => t.status === 'overdue');
  else if (filter === 'completed') filtered = filtered.filter(t => t.status === 'completed');
  else if (filter === 'focus') filtered = filtered.filter(t => t.todayFocus);
  else if (filter === 'ai') filtered = filtered.filter(t => t.status === 'ai-recommended');

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.module.toLowerCase().includes(q) ||
      t.context.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q)
    );
  }

  const kpis = [
    renderKpiTile({ key: 'active', label: 'Active', value: activeCount, caption: 'ready to start', tone: 'blue', iconName: 'lockOpen', isActive: filter === 'active', onClickAttr: `data-action="dash-filter" data-filter="active"` }),
    renderKpiTile({ key: 'in-progress', label: 'In Progress', value: inProgCount, caption: 'active focus', tone: 'orange', iconName: 'wrench', isActive: filter === 'in-progress', onClickAttr: `data-action="dash-filter" data-filter="in-progress"` }),
    renderKpiTile({ key: 'overdue', label: 'Overdue', value: overdueCount, caption: overdueCount ? 'deadline passed' : 'all on track', tone: 'coral', iconName: 'alert', isActive: filter === 'overdue', onClickAttr: `data-action="dash-filter" data-filter="overdue"` }),
    renderKpiTile({ key: 'completed', label: 'Completed · 30d', value: doneCount + 48, caption: `${doneCount} finished today`, tone: 'green', iconName: 'checkCircle', isActive: filter === 'completed', onClickAttr: `data-action="dash-filter" data-filter="completed"` }),
    renderKpiTile({ key: 'focus', label: "Today's Focus", value: focusCount, caption: 'priority queue', tone: 'cyan', iconName: 'target', isActive: filter === 'focus', onClickAttr: `data-action="dash-filter" data-filter="focus"` }),
    renderKpiTile({ key: 'ai', label: 'French Streak', value: `${state.frenchStreak}d`, caption: `${aiCount} AI ${aiCount === 1 ? 'pick' : 'picks'} due`, tone: 'amber', iconName: 'flame', isActive: filter === 'ai', onClickAttr: `data-action="dash-filter" data-filter="ai"` })
  ].join('');

  const upcomingBlocks = state.plannerBlocks.filter(b => b.status !== 'completed').slice(0, 4);
  const deadlines = [
    ...state.courses.filter(c => c.daysToExam <= 18).map(c => ({ title: `${c.title} Exam`, sub: `${c.id} · ${c.nextExam}`, badge: `${c.daysToExam}d left`, cls: c.daysToExam <= 9 ? 'badge-overdue' : 'badge-high' })),
    ...state.projects.filter(p => p.status !== 'completed' && p.daysLeft <= 15).map(p => ({ title: p.title, sub: `${p.id} · ${p.deadline}`, badge: p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d late` : `${p.daysLeft}d left`, cls: p.daysLeft < 0 ? 'badge-overdue' : 'badge-normal' }))
  ].slice(0, 4);

  return `
    <div class="view-fade">
      <section class="kpi-grid" aria-label="Productivity summary metrics">${kpis}</section>

      <div class="filter-strip">
        <div class="chip-group">
          <button type="button" class="filter-chip ${filter === 'all' ? 'is-active' : ''}" data-action="dash-filter" data-filter="all">All (${state.tasks.length})</button>
          <button type="button" class="filter-chip ${filter === 'focus' ? 'is-active' : ''}" data-action="dash-filter" data-filter="focus">Today's Priorities (${focusCount})</button>
          <button type="button" class="filter-chip ${filter === 'in-progress' ? 'is-active' : ''}" data-action="dash-filter" data-filter="in-progress">In Progress (${inProgCount})</button>
          <button type="button" class="filter-chip ${filter === 'overdue' ? 'is-active' : ''}" data-action="dash-filter" data-filter="overdue">Overdue (${overdueCount})</button>
          <button type="button" class="filter-chip ${filter === 'ai' ? 'is-active' : ''}" data-action="dash-filter" data-filter="ai">AI Recommended (${aiCount})</button>
        </div>
        <div class="search-box">
          ${icon('search', 15)}
          <input id="dash-search" class="input" type="search" placeholder="Filter tasks, courses, IDs..." value="${escapeHtml(searchQuery)}" />
        </div>
      </div>

      <section class="cards-grid ${state.compactMode ? 'is-compact' : ''}" aria-label="Priority activity cards">
        ${filtered.length ? filtered.map(t => renderTaskCard(t, state.compactMode)).join('') : `
          <div class="empty-state">
            ${icon('checkCircle', 28)}
            <strong>No items match this filter</strong>
            <span class="section-sub">Switch filters above or add a new priority item with the + button.</span>
            <button type="button" class="btn btn-ghost btn-sm" data-action="dash-filter" data-filter="all">Show all items</button>
          </div>
        `}
      </section>

      <section class="two-col-grid">
        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent"></span>AI-Generated Daily Plan</h2>
              <p class="section-sub">Time-blocked around your deadlines and energy curve</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="nav" data-view="planner">Full Planner ${icon('arrowRight', 13)}</button>
          </div>
          <div class="panel-list">
            ${upcomingBlocks.map(b => {
              const sm = statusMeta(b.status);
              return `
                <div class="compact-row">
                  <div class="compact-row-left">
                    <span class="row-time-pill">${escapeHtml(b.start)}–${escapeHtml(b.end)}</span>
                    <div class="row-info">
                      <div class="row-title">${escapeHtml(b.title)}</div>
                      <div class="row-sub">${escapeHtml(b.aiNote)}</div>
                    </div>
                  </div>
                  <span class="badge ${sm.badgeClass}">${escapeHtml(b.duration)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent is-coral"></span>Upcoming Deadlines</h2>
              <p class="section-sub">Exams and project milestones due soon</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="nav" data-view="study">View Study ${icon('arrowRight', 13)}</button>
          </div>
          <div class="panel-list">
            ${deadlines.map(d => `
              <div class="compact-row">
                <div class="row-info">
                  <div class="row-title">${escapeHtml(d.title)}</div>
                  <div class="row-sub">${escapeHtml(d.sub)}</div>
                </div>
                <span class="badge ${d.cls}">${escapeHtml(d.badge)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   2. PROJECTS VIEW
   -------------------------------------------------------------------------- */
function renderProjectsView(state) {
  const projects = state.projects;
  const f = state.projectsFilter;
  const list = f === 'all' ? projects : (f === 'high' ? projects.filter(p => p.priority === 'high') : projects.filter(p => p.status === f));

  const kpis = [
    renderKpiTile({ label: 'Total Projects', value: projects.length, caption: 'active workspace', tone: 'blue', iconName: 'folder', isActive: f === 'all', onClickAttr: `data-action="proj-filter" data-filter="all"` }),
    renderKpiTile({ label: 'In Progress', value: projects.filter(p => p.status === 'in-progress').length, caption: 'shipping now', tone: 'orange', iconName: 'wrench', isActive: f === 'in-progress', onClickAttr: `data-action="proj-filter" data-filter="in-progress"` }),
    renderKpiTile({ label: 'Overdue', value: projects.filter(p => p.status === 'overdue').length, caption: 'needs attention', tone: 'coral', iconName: 'alert', isActive: f === 'overdue', onClickAttr: `data-action="proj-filter" data-filter="overdue"` }),
    renderKpiTile({ label: 'Completed', value: projects.filter(p => p.status === 'completed').length, caption: 'milestones closed', tone: 'green', iconName: 'checkCircle', isActive: f === 'completed', onClickAttr: `data-action="proj-filter" data-filter="completed"` }),
    renderKpiTile({ label: 'High Priority', value: projects.filter(p => p.priority === 'high').length, caption: 'key deliverables', tone: 'cyan', iconName: 'target', isActive: f === 'high', onClickAttr: `data-action="proj-filter" data-filter="high"` }),
    renderKpiTile({ label: 'Avg Completion', value: `${Math.round(projects.reduce((s, p) => s + p.progress, 0) / Math.max(1, projects.length))}%`, caption: 'across all tracks', tone: 'amber', iconName: 'star', isActive: false })
  ].join('');

  return `
    <div class="view-fade">
      <section class="kpi-grid">${kpis}</section>
      <section class="cards-grid ${state.compactMode ? 'is-compact' : ''}">
        ${list.map(p => {
          const sm = statusMeta(p.status);
          const pm = priorityMeta(p.priority);
          const doneM = p.milestones.filter(m => m.done).length;
          return `
            <article class="item-card status-${escapeHtml(p.status)}">
              <div class="card-top-row">
                <div class="card-badges">
                  <span class="badge ${sm.badgeClass}">${icon(sm.icon, 12)} ${escapeHtml(sm.label)}</span>
                  <span class="badge ${pm.badgeClass}">${escapeHtml(pm.shortLabel)}</span>
                </div>
                <span class="card-code">#${escapeHtml(p.id)}</span>
              </div>

              <h3 class="card-title" data-action="open-project" data-id="${escapeHtml(p.id)}">${escapeHtml(p.title)}</h3>

              <div class="card-body-meta">
                <div class="meta-line"><span class="${sm.iconColor}">${icon('layers', 13)}</span><span>${escapeHtml(p.category)}</span></div>
                <div class="meta-line is-muted"><span class="${sm.iconColor}">${icon('calendar', 13)}</span><span>Due ${escapeHtml(p.deadline)}</span></div>
                ${!state.compactMode ? `
                <div class="card-stamp-wrap">
                  <div class="status-stamp ${sm.stampClass}">${icon(sm.icon, 14)} <span>${escapeHtml(sm.stamp)}</span></div>
                </div>` : ''}
              </div>

              <div class="progress-wrap">
                <div class="progress-head">
                  <span>Milestones (${doneM}/${p.milestones.length})</span>
                  <span class="mono" style="color:#f8fafc;font-weight:700;">${p.progress}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${sm.progressColor}" style="width:${p.progress}%"></div>
                </div>
              </div>

              <div class="card-footer-meta">
                <div class="card-tags-left">
                  ${icon('users', 13)}
                  <span class="card-owner-text">${escapeHtml(p.owner)}</span>
                  <span class="mini-pill is-you">YOU</span>
                </div>
                <span class="card-timer ${p.status === 'overdue' ? 'is-overdue' : (p.status === 'completed' ? 'is-done' : '')}">
                  ${p.status === 'completed' ? 'closed' : (p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d overdue` : `${p.daysLeft}d left`)}
                </span>
              </div>

              <button type="button" class="btn btn-card-open" data-action="open-project" data-id="${escapeHtml(p.id)}">
                ${icon('arrowRight', 13)} Open Milestones
              </button>
            </article>
          `;
        }).join('')}
      </section>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   3. STUDY VIEW
   -------------------------------------------------------------------------- */
function renderStudyView(state) {
  const courses = state.courses;
  const f = state.studyFilter;
  const list = f === 'all' ? courses : (f === 'revision' ? courses.filter(c => c.revisionDue) : (f === 'exams' ? courses.filter(c => c.daysToExam <= 18) : courses.filter(c => c.status === f)));
  const totalLabsDone = courses.reduce((s, c) => s + c.labsDone, 0);
  const totalLabs = courses.reduce((s, c) => s + c.labsTotal, 0);
  const totalHours = courses.reduce((s, c) => s + c.hoursLogged, 0).toFixed(1);

  const kpis = [
    renderKpiTile({ label: 'Subjects', value: courses.length, caption: 'spring semester', tone: 'blue', iconName: 'book', isActive: f === 'all', onClickAttr: `data-action="study-filter" data-filter="all"` }),
    renderKpiTile({ label: 'In Progress', value: courses.filter(c => c.status === 'in-progress' || c.status === 'active').length, caption: 'active modules', tone: 'orange', iconName: 'wrench', isActive: f === 'in-progress', onClickAttr: `data-action="study-filter" data-filter="in-progress"` }),
    renderKpiTile({ label: 'Upcoming Exams', value: courses.filter(c => c.daysToExam <= 18).length, caption: 'within 18 days', tone: 'coral', iconName: 'alert', isActive: f === 'exams', onClickAttr: `data-action="study-filter" data-filter="exams"` }),
    renderKpiTile({ label: 'Labs Done', value: `${totalLabsDone}/${totalLabs}`, caption: 'practical sessions', tone: 'green', iconName: 'flask', isActive: f === 'completed', onClickAttr: `data-action="study-filter" data-filter="completed"` }),
    renderKpiTile({ label: 'Revision Due', value: courses.filter(c => c.revisionDue).length, caption: 'AI spaced review', tone: 'cyan', iconName: 'sparkles', isActive: f === 'revision', onClickAttr: `data-action="study-filter" data-filter="revision"` }),
    renderKpiTile({ label: 'Hours Logged', value: `${totalHours}h`, caption: 'focused study', tone: 'amber', iconName: 'graduation', isActive: false })
  ].join('');

  return `
    <div class="view-fade">
      <section class="kpi-grid">${kpis}</section>
      <section class="cards-grid ${state.compactMode ? 'is-compact' : ''}">
        ${list.map(c => {
          const sm = statusMeta(c.status);
          const pm = priorityMeta(c.priority);
          return `
            <article class="item-card status-${escapeHtml(c.status)}">
              <div class="card-top-row">
                <div class="card-badges">
                  <span class="badge ${sm.badgeClass}">${icon(sm.icon, 12)} ${escapeHtml(sm.label)}</span>
                  <span class="badge ${pm.badgeClass}">${escapeHtml(c.type)}</span>
                </div>
                <span class="card-code">#${escapeHtml(c.id)}</span>
              </div>

              <h3 class="card-title" data-action="open-course" data-id="${escapeHtml(c.id)}">${escapeHtml(c.title)}</h3>

              <div class="card-body-meta">
                <div class="meta-line"><span class="${sm.iconColor}">${icon('users', 13)}</span><span>${escapeHtml(c.instructor)}</span></div>
                <div class="meta-line is-muted"><span class="${sm.iconColor}">${icon('flask', 13)}</span><span>Labs: ${c.labsDone}/${c.labsTotal} · ${c.hoursLogged}h logged</span></div>
                ${!state.compactMode ? `
                <div class="card-stamp-wrap">
                  <div class="status-stamp ${sm.stampClass}">${icon(sm.icon, 14)} <span>${escapeHtml(sm.stamp)}</span></div>
                </div>` : ''}
              </div>

              <div class="progress-wrap">
                <div class="progress-head">
                  <span>Syllabus Mastery</span>
                  <span class="mono" style="color:#f8fafc;font-weight:700;">${c.progress}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${sm.progressColor}" style="width:${c.progress}%"></div>
                </div>
              </div>

              <div class="card-footer-meta">
                <div class="card-tags-left">
                  ${icon('calendar', 13)}
                  <span class="card-owner-text">Exam: ${escapeHtml(c.nextExam)}</span>
                </div>
                <span class="card-timer ${c.daysToExam <= 9 ? 'is-overdue' : ''}">${c.daysToExam}d away</span>
              </div>

              <button type="button" class="btn btn-card-open" data-action="open-course" data-id="${escapeHtml(c.id)}">
                ${icon('arrowRight', 13)} Open Module
              </button>
            </article>
          `;
        }).join('')}
      </section>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   4. FRENCH LEARNING VIEW
   -------------------------------------------------------------------------- */
function renderFrenchView(state, cardFlipped, grammarChoice) {
  const vocab = state.frenchVocab;
  const masteredCount = vocab.filter(v => v.mastered).length;
  const curVocab = vocab[state.frenchVocabIndex % vocab.length];
  const curGram = state.frenchGrammar[state.frenchGrammarIndex % state.frenchGrammar.length];
  const accuracy = Math.round((state.frenchGrammarScore / Math.max(1, state.frenchGrammarAttempts)) * 100);

  const kpis = [
    renderKpiTile({ label: 'Daily Streak', value: `${state.frenchStreak}d`, caption: 'consecutive days', tone: 'amber', iconName: 'flame', isActive: false }),
    renderKpiTile({ label: 'Vocab Mastered', value: `${masteredCount}/${vocab.length}`, caption: 'DELF B2 deck', tone: 'cyan', iconName: 'languages', isActive: true }),
    renderKpiTile({ label: 'Grammar Score', value: `${accuracy}%`, caption: `${state.frenchGrammarScore}/${state.frenchGrammarAttempts} correct`, tone: 'green', iconName: 'checkCircle', isActive: false }),
    renderKpiTile({ label: 'Listening', value: `${state.frenchActivities.filter(a => a.kind === 'Listening' && a.done).length}/1`, caption: 'active shadowing', tone: 'blue', iconName: 'headphones', isActive: false }),
    renderKpiTile({ label: 'Pending Drills', value: state.frenchActivities.filter(a => !a.done).length, caption: 'reading & audio', tone: 'orange', iconName: 'book', isActive: false }),
    renderKpiTile({ label: 'Weekly XP', value: state.frenchXP, caption: 'level B2 track', tone: 'coral', iconName: 'star', isActive: false })
  ].join('');

  return `
    <div class="view-fade">
      <section class="kpi-grid">${kpis}</section>

      <section class="french-top-grid">
        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent is-blue"></span>Daily Vocabulary Flashcard</h2>
              <p class="section-sub">Click card to flip · Card ${(state.frenchVocabIndex % vocab.length) + 1} of ${vocab.length}</p>
            </div>
            <div style="display:flex;gap:7px;">
              <button type="button" class="btn btn-ghost btn-sm" data-action="french-speak" data-text="${escapeHtml(curVocab.word)}">${icon('volume', 14)} Listen</button>
              <span class="badge ${curVocab.mastered ? 'badge-completed' : 'badge-in-progress'}">${curVocab.mastered ? 'Mastered' : 'Review'}</span>
            </div>
          </div>

          <div class="flashcard-stage ${cardFlipped ? 'is-flipped' : ''}" data-action="french-flip" role="button" tabindex="0" aria-label="Flip vocabulary flashcard">
            <div class="flashcard-inner">
              <div class="flashcard-face">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="badge badge-normal">${escapeHtml(curVocab.type)}</span>
                  <span class="section-sub">Tap to reveal meaning</span>
                </div>
                <div>
                  <div class="flashcard-word">${escapeHtml(curVocab.word)}</div>
                  <div class="flashcard-phonetic">${escapeHtml(curVocab.phonetic)}</div>
                </div>
                <div class="flashcard-example">${escapeHtml(curVocab.example)}</div>
              </div>
              <div class="flashcard-face is-back">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="badge badge-completed">English Meaning</span>
                  <span class="section-sub">Tap to flip back</span>
                </div>
                <div>
                  <div class="flashcard-word" style="font-size:1.4rem;color:#34d399;">${escapeHtml(curVocab.meaning)}</div>
                </div>
                <div class="flashcard-example">${escapeHtml(curVocab.translation)}</div>
              </div>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" data-action="french-prev">Previous</button>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-orange-soft btn-sm" data-action="french-mark" data-mastered="false">Review Again</button>
              <button type="button" class="btn btn-green-soft btn-sm" data-action="french-mark" data-mastered="true">${icon('check', 13)} Mark Mastered</button>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-action="french-next">Next ${icon('arrowRight', 13)}</button>
          </div>
        </div>

        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent is-cyan"></span>Grammar Exercise</h2>
              <p class="section-sub">Topic: ${escapeHtml(curGram.topic)}</p>
            </div>
            <span class="badge badge-ai">${icon('sparkles', 12)} Drill ${(state.frenchGrammarIndex % state.frenchGrammar.length) + 1}/${state.frenchGrammar.length}</span>
          </div>

          <div style="padding:16px;border-radius:12px;background:#0a1220;border:1px solid rgba(148,163,184,0.16);font-size:1.02rem;font-weight:600;color:#f8fafc;line-height:1.5;">
            ${escapeHtml(curGram.prompt)}
          </div>

          <div class="grammar-options">
            ${curGram.options.map((opt, idx) => {
              let cls = '';
              if (grammarChoice !== null) {
                if (idx === curGram.answer) cls = 'is-correct';
                else if (idx === grammarChoice) cls = 'is-wrong';
              }
              return `<button type="button" class="grammar-option ${cls}" data-action="grammar-answer" data-index="${idx}" ${grammarChoice !== null ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
            }).join('')}
          </div>

          ${grammarChoice !== null ? `
            <div class="compact-row" style="border-color:${grammarChoice === curGram.answer ? 'rgba(52,211,153,0.4)' : 'rgba(248,113,113,0.4)'};">
              <div class="row-info">
                <div class="row-title" style="color:${grammarChoice === curGram.answer ? '#34d399' : '#f87171'};white-space:normal;">
                  ${grammarChoice === curGram.answer ? 'Exact! +20 XP earned.' : 'Not quite — review this rule:'}
                </div>
                <div class="row-sub" style="margin-top:2px;">${escapeHtml(curGram.explanation)}</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-action="grammar-next">Next</button>
            </div>
          ` : `<div class="section-sub">Choose the correct option to check your grammar and earn +20 XP.</div>`}
        </div>
      </section>

      <section class="cards-grid">
        ${state.frenchActivities.map(act => {
          const sm = statusMeta(act.done ? 'completed' : act.status);
          return `
            <article class="item-card status-${act.done ? 'completed' : act.status}">
              <div class="card-top-row">
                <div class="card-badges">
                  <span class="badge ${sm.badgeClass}">${icon(sm.icon, 12)} ${act.done ? 'Completed' : escapeHtml(sm.label)}</span>
                  <span class="badge badge-normal">${escapeHtml(act.kind)}</span>
                </div>
                <span class="card-code">#${escapeHtml(act.id)}</span>
              </div>
              <h3 class="card-title">${escapeHtml(act.title)}</h3>
              <p style="font-size:0.81rem;color:#cbd5e1;line-height:1.5;font-style:italic;">“${escapeHtml(act.excerpt)}”</p>
              <div class="meta-line is-muted">${icon('clock', 13)} <span>${escapeHtml(act.level)}</span></div>
              <div style="display:flex;gap:8px;margin-top:auto;">
                <button type="button" class="btn btn-ghost btn-sm" style="flex:1;" data-action="french-speak" data-text="${escapeHtml(act.excerpt)}">${icon('volume', 13)} Play Audio</button>
                <button type="button" class="btn ${act.done ? 'btn-green-soft' : 'btn-card-open'} btn-sm" style="flex:1;" data-action="french-toggle-act" data-id="${escapeHtml(act.id)}">
                  ${act.done ? `${icon('check', 13)} Done` : `${icon('checkCircle', 13)} Complete`}
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   5. AI DAILY PLANNER VIEW
   -------------------------------------------------------------------------- */
function renderPlannerView(state, focusTimer) {
  const blocks = state.plannerBlocks;
  const doneBlocks = blocks.filter(b => b.status === 'completed').length;
  const breakBlocks = blocks.filter(b => b.category === 'Break').length;
  const highBlocks = blocks.filter(b => b.priority === 'high').length;
  const totalMins = blocks.reduce((s, b) => s + parseInt(b.duration, 10), 0);

  const kpis = [
    renderKpiTile({ label: 'Scheduled', value: `${(totalMins / 60).toFixed(1)}h`, caption: `${blocks.length} time blocks`, tone: 'blue', iconName: 'calendar', isActive: false }),
    renderKpiTile({ label: 'Deep Focus', value: '3.9h', caption: 'peak cognitive slots', tone: 'orange', iconName: 'bolt', isActive: true }),
    renderKpiTile({ label: 'High Priority', value: highBlocks, caption: 'critical outcomes', tone: 'coral', iconName: 'alert', isActive: false }),
    renderKpiTile({ label: 'Completed', value: `${doneBlocks}/${blocks.length}`, caption: 'blocks checked off', tone: 'green', iconName: 'checkCircle', isActive: false }),
    renderKpiTile({ label: 'AI Optimized', value: blocks.filter(b => b.status === 'ai-recommended').length, caption: 'auto-placed slots', tone: 'cyan', iconName: 'sparkles', isActive: false }),
    renderKpiTile({ label: 'Breaks', value: breakBlocks, caption: 'recovery buffers', tone: 'amber', iconName: 'coffee', isActive: false })
  ].join('');

  const mm = String(Math.floor(focusTimer.remaining / 60)).padStart(2, '0');
  const ss = String(focusTimer.remaining % 60).padStart(2, '0');

  return `
    <div class="view-fade">
      <section class="kpi-grid">${kpis}</section>

      <section class="planner-layout">
        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent"></span>Monday, December 28 — Schedule</h2>
              <p class="section-sub">Balanced deep work, overdue catch-up, French streak, and recovery breaks</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-orange btn-sm" data-action="planner-regen">${icon('sparkles', 13)} AI Rebalance</button>
              <button type="button" class="btn btn-primary btn-sm" data-action="open-modal">${icon('plus', 13)} Add Block</button>
            </div>
          </div>

          <div class="timeline-list">
            ${blocks.map(b => {
              const sm = statusMeta(b.status);
              const pm = priorityMeta(b.priority);
              return `
                ${b.isCurrent ? '<div class="now-divider">CURRENT WINDOW · 14:15</div>' : ''}
                <div class="time-block tone-${escapeHtml(b.tone)} ${b.status === 'completed' ? 'is-done' : ''}">
                  <div class="time-range">
                    <span>${escapeHtml(b.start)}–${escapeHtml(b.end)}</span>
                    <span class="time-dur">${escapeHtml(b.duration)} · ${escapeHtml(b.category)}</span>
                  </div>
                  <div class="block-main">
                    <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                      <span class="block-title">${escapeHtml(b.title)}</span>
                      <span class="badge ${pm.badgeClass}">${escapeHtml(pm.shortLabel)}</span>
                    </div>
                    <div class="block-desc">${escapeHtml(b.detail)}</div>
                    <div class="section-sub" style="color:#22d3ee;font-size:0.72rem;">${icon('sparkles', 11)} ${escapeHtml(b.aiNote)}</div>
                  </div>
                  <div class="block-actions">
                    <button type="button" class="btn btn-ghost btn-sm" data-action="timer-load" data-title="${escapeHtml(b.title)}" data-mins="${parseInt(b.duration, 10)}" title="Load into focus timer">${icon('play', 12)}</button>
                    <button type="button" class="btn ${b.status === 'completed' ? 'btn-green-soft' : 'btn-orange-soft'} btn-sm" data-action="planner-toggle" data-id="${escapeHtml(b.id)}">
                      ${b.status === 'completed' ? `${icon('check', 12)} Done` : 'Complete'}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="panel">
            <div class="section-header">
              <h2 class="section-title"><span class="section-title-accent is-orange"></span>Focus Session Timer</h2>
              <span class="badge badge-in-progress">${focusTimer.running ? 'Running' : 'Ready'}</span>
            </div>
            <div class="focus-timer-ring">
              <span class="section-sub" style="text-align:center;">${escapeHtml(focusTimer.label)}</span>
              <div class="focus-timer-display" id="focus-timer-display">${mm}:${ss}</div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-orange btn-sm" data-action="timer-toggle">
                  ${focusTimer.running ? `${icon('pause', 13)} Pause` : `${icon('play', 13)} Start`}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" data-action="timer-reset">${icon('rotate', 13)} Reset</button>
              </div>
            </div>
          </div>

          <div class="panel">
            <h2 class="section-title"><span class="section-title-accent is-cyan"></span>AI Scheduling Insights</h2>
            <div class="panel-list">
              <div class="compact-row">
                <div class="row-info">
                  <div class="row-title" style="white-space:normal;">Overdue Escalation</div>
                  <div class="row-sub">SQL B-Tree revision was slotted at 15:45 with a 15m recovery buffer beforehand to avoid fatigue.</div>
                </div>
              </div>
              <div class="compact-row">
                <div class="row-info">
                  <div class="row-title" style="white-space:normal;">Streak Protection</div>
                  <div class="row-sub">35m French shadowing at 17:00 protects your 14-day streak before evening downtime.</div>
                </div>
              </div>
              <div class="compact-row">
                <div class="row-info">
                  <div class="row-title" style="white-space:normal;">Evening Consolidation</div>
                  <div class="row-sub">Light TCP recall session at 19:45 boosts overnight memory retention.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   6. AI ASSISTANT VIEW
   -------------------------------------------------------------------------- */
function renderAssistantView(state) {
  const suggestions = [
    { label: 'Plan my evening', prompt: 'Plan my evening schedule around my energy level' },
    { label: 'Summarize overdue', prompt: 'Summarize overdue items and what to tackle first' },
    { label: 'Prioritize projects', prompt: 'Prioritize my active projects by deadline' },
    { label: 'Exam readiness check', prompt: 'How ready am I for my upcoming exams?' },
    { label: 'French B2 coach', prompt: 'Give me a quick French B2 tip and vocab challenge' }
  ];

  return `
    <div class="view-fade">
      <section class="chat-layout">
        <div class="chat-panel">
          <div style="padding:14px 18px;border-bottom:1px solid rgba(148,163,184,0.12);display:flex;align-items:center;justify-content:space-between;background:rgba(8,14,24,0.75);">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="chat-avatar is-ai">${icon('sparkles', 16)}</div>
              <div>
                <div style="font-size:0.92rem;font-weight:700;color:#fff;">FocusGrid AI Coach</div>
                <div class="section-sub">Context-aware across your tasks, study, projects & French</div>
              </div>
            </div>
            <span class="badge badge-completed">Live State Synced</span>
          </div>

          <div class="chat-messages" id="chat-messages">
            ${state.chatMessages.map(m => `
              <div class="chat-msg ${m.role === 'user' ? 'is-user' : 'is-ai'}">
                <div class="chat-avatar ${m.role === 'user' ? 'is-user' : 'is-ai'}">${m.role === 'user' ? 'YOU' : icon('sparkles', 15)}</div>
                <div class="chat-bubble">
                  <div>${escapeHtml(m.text)}</div>
                  ${m.items && m.items.length ? `
                    <div class="chat-structured-list">
                      ${m.items.map(it => `
                        <div class="chat-structured-item">
                          <span style="color:#e2e8f0;font-weight:600;">${escapeHtml(it.label)}</span>
                          <span class="badge badge-${it.tone === 'coral' ? 'overdue' : (it.tone === 'orange' ? 'in-progress' : (it.tone === 'green' ? 'completed' : 'ai'))}">${escapeHtml(it.meta)}</span>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                  ${m.actions && m.actions.length ? `
                    <div class="chat-action-row">
                      ${m.actions.map(a => a.nav ? `
                        <button type="button" class="btn btn-card-open btn-sm" style="width:auto;" data-action="nav" data-view="${escapeHtml(a.nav)}">${escapeHtml(a.label)}</button>
                      ` : `
                        <button type="button" class="btn btn-ghost btn-sm" data-action="chat-suggest" data-prompt="${escapeHtml(a.prompt)}">${escapeHtml(a.label)}</button>
                      `).join('')}
                    </div>
                  ` : ''}
                  <div class="mono" style="font-size:0.66rem;color:#6c7f99;align-self:flex-end;">${escapeHtml(m.time)}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <form class="chat-composer" id="chat-form">
            <div class="chip-group">
              ${suggestions.map(s => `<button type="button" class="filter-chip" data-action="chat-suggest" data-prompt="${escapeHtml(s.prompt)}">${escapeHtml(s.label)}</button>`).join('')}
            </div>
            <div class="chat-input-row">
              <input id="chat-input" class="input" type="text" placeholder="Ask about your schedule, exams, projects, or French..." autocomplete="off" />
              <button type="submit" class="btn btn-orange" style="height:40px;padding:0 16px;">${icon('send', 15)} Send</button>
            </div>
          </form>
        </div>

        <aside style="display:flex;flex-direction:column;gap:14px;">
          <div class="panel">
            <h2 class="section-title"><span class="section-title-accent is-cyan"></span>Workspace Snapshot</h2>
            <div class="panel-list">
              <div class="compact-row">
                <span class="row-sub">Overdue Items</span>
                <span class="badge badge-overdue">${state.tasks.filter(t => t.status === 'overdue').length}</span>
              </div>
              <div class="compact-row">
                <span class="row-sub">In Progress</span>
                <span class="badge badge-in-progress">${state.tasks.filter(t => t.status === 'in-progress').length}</span>
              </div>
              <div class="compact-row">
                <span class="row-sub">Projects Active</span>
                <span class="badge badge-normal">${state.projects.filter(p => p.status !== 'completed').length}</span>
              </div>
              <div class="compact-row">
                <span class="row-sub">French Streak</span>
                <span class="badge badge-amber">${state.frenchStreak} days</span>
              </div>
            </div>
          </div>

          <div class="panel">
            <h2 class="section-title"><span class="section-title-accent"></span>Quick Actions</h2>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="btn btn-card-open" data-action="nav" data-view="planner">${icon('calendar', 14)} Open AI Planner</button>
              <button type="button" class="btn btn-ghost" style="width:100%;" data-action="nav" data-view="french">${icon('languages', 14)} Practice French B2</button>
              <button type="button" class="btn btn-ghost" style="width:100%;" data-action="chat-clear">${icon('trash', 14)} Clear Chat</button>
            </div>
          </div>
        </aside>
      </section>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   7. PROGRESS & ANALYTICS VIEW
   -------------------------------------------------------------------------- */
function renderProgressView(state) {
  const range = state.progressRange;
  const ds = state.analytics[range];

  const kpis = [
    renderKpiTile({ label: 'Completion Rate', value: ds.completionRate, caption: `${range} average`, tone: 'green', iconName: 'checkCircle', isActive: false }),
    renderKpiTile({ label: 'Tasks Closed', value: ds.totalTasks, caption: `${range} total`, tone: 'blue', iconName: 'listChecks', isActive: range === 'weekly', onClickAttr: `data-action="progress-range" data-range="weekly"` }),
    renderKpiTile({ label: 'Focus Time', value: ds.avgHours, caption: 'deep work avg', tone: 'orange', iconName: 'clock', isActive: range === 'monthly', onClickAttr: `data-action="progress-range" data-range="monthly"` }),
    renderKpiTile({ label: 'French Streak', value: `${state.frenchStreak}d`, caption: 'best: 21 days', tone: 'amber', iconName: 'flame', isActive: false }),
    renderKpiTile({ label: 'Peak Score', value: `${Math.max(...ds.focusScore)}%`, caption: 'best day/week', tone: 'cyan', iconName: 'target', isActive: false }),
    renderKpiTile({ label: 'Exams Ready', value: `${state.courses.filter(c => c.progress >= 75).length}/${state.courses.length}`, caption: 'above 75% mastery', tone: 'coral', iconName: 'graduation', isActive: false })
  ].join('');

  return `
    <div class="view-fade">
      <div class="filter-strip">
        <div class="chip-group">
          <button type="button" class="filter-chip ${range === 'weekly' ? 'is-active' : ''}" data-action="progress-range" data-range="weekly">Weekly View</button>
          <button type="button" class="filter-chip ${range === 'monthly' ? 'is-active' : ''}" data-action="progress-range" data-range="monthly">Monthly View</button>
        </div>
        <span class="section-sub">Updated live from your completed modules and study sessions</span>
      </div>

      <section class="kpi-grid">${kpis}</section>

      <section class="charts-grid">
        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent is-blue"></span>Focused Study & Work Hours</h2>
              <p class="section-sub">Orange bar highlights your peak output period</p>
            </div>
            <span class="badge badge-normal">${range === 'weekly' ? 'Hours / Day' : 'Hours / Week'}</span>
          </div>
          <div class="chart-box">
            ${renderActivityBarChart(ds.labels, ds.studyHours, ds.tasksDone, 'h')}
          </div>
        </div>

        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent"></span>Time Allocation</h2>
              <p class="section-sub">Balanced across learning & builds</p>
            </div>
            <span class="badge badge-completed">On Target</span>
          </div>
          <div class="chart-box">
            ${renderDonutChart(state.analytics.allocation, range === 'monthly' ? '22.1h' : ds.avgHours, range === 'monthly' ? 'Avg / Week' : 'Avg / Day')}
          </div>
        </div>
      </section>

      <section class="charts-grid">
        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent is-green"></span>Focus Quality Trend</h2>
              <p class="section-sub">Self-tracked session focus percentage</p>
            </div>
            <span class="badge badge-completed">+6% vs prior</span>
          </div>
          <div class="chart-box">
            ${renderTrendLineChart(ds.labels, ds.focusScore)}
          </div>
        </div>

        <div class="panel">
          <div class="section-header">
            <div>
              <h2 class="section-title"><span class="section-title-accent is-cyan"></span>12-Week Consistency Heatmap</h2>
              <p class="section-sub">Daily streak & study rhythm</p>
            </div>
            <span class="badge badge-amber">${state.frenchStreak}d streak</span>
          </div>
          ${renderConsistencyHeatmap()}
        </div>
      </section>
    </div>
  `;
}
