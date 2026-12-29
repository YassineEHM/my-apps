/* ==========================================================================
   FOCUSGRID — APPLICATION CONTROLLER
   Interactive state wiring, drawers, quick-add modal, timers, AI coach & persistence
   ========================================================================== */

let state = loadState();
let searchQuery = '';
let drawerTarget = null; // { kind: 'task' | 'project' | 'course', id: string }
let cardFlipped = false;
let grammarChoice = null;
let focusTimer = {
  label: 'FocusGrid Analytics Exporter',
  duration: 25 * 60,
  remaining: 25 * 60,
  running: false
};

const VIEW_META = {
  dashboard: { title: 'Daily Overview', icon: 'listChecks', subtitle: 'Personal Productivity & Learning' },
  projects:  { title: 'Projects', icon: 'folder', subtitle: 'Milestones & Deliverables' },
  study:     { title: 'Study Modules', icon: 'book', subtitle: 'Courses, Labs & Exams' },
  french:    { title: 'French Learning', icon: 'languages', subtitle: 'DELF B2 Daily Track' },
  planner:   { title: 'AI Daily Planner', icon: 'calendar', subtitle: 'Smart Time-Blocking' },
  assistant: { title: 'AI Assistant', icon: 'sparkles', subtitle: 'Context-Aware Coach' },
  progress:  { title: 'Progress & Analytics', icon: 'chart', subtitle: 'Weekly & Monthly Insights' }
};

function showToast(msg, tone = 'green') {
  const wrap = document.getElementById('toast-container');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = `toast ${tone === 'orange' ? 'is-orange' : (tone === 'cyan' ? 'is-cyan' : '')}`;
  el.innerHTML = `${icon(tone === 'orange' ? 'bolt' : (tone === 'cyan' ? 'sparkles' : 'checkCircle'), 15)} <span>${escapeHtml(msg)}</span>`;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 220ms ease';
    setTimeout(() => el.remove(), 240);
  }, 2600);
}

function getHeaderPill() {
  const overdue = state.tasks.filter(t => t.status === 'overdue').length;
  const remaining = state.tasks.filter(t => t.todayFocus && t.status !== 'completed').length;
  if (state.activeView === 'french') {
    return { cls: '', icon: 'flame', text: `${state.frenchStreak}-day learning streak active` };
  }
  if (state.activeView === 'assistant') {
    return { cls: '', icon: 'sparkles', text: 'Coach ready · Workspace synced' };
  }
  if (overdue > 0) {
    return { cls: 'is-alert', icon: 'alert', text: `${overdue} overdue item · ${remaining} priorities left today` };
  }
  if (remaining === 0) {
    return { cls: '', icon: 'checkCircle', text: 'All daily priorities completed' };
  }
  return { cls: 'is-warning', icon: 'clock', text: `${remaining} priorities remaining · On track` };
}

function renderApp() {
  const meta = VIEW_META[state.activeView] || VIEW_META.dashboard;
  const pill = getHeaderPill();
  const overdueBadge = state.tasks.filter(t => t.status === 'overdue').length;
  const activeProjBadge = state.projects.filter(p => p.status !== 'completed').length;

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', badge: '' },
    { key: 'projects', label: 'Projects', icon: 'folder', badge: activeProjBadge },
    { key: 'study', label: 'Study', icon: 'book', badge: state.courses.length },
    { key: 'french', label: 'French', icon: 'languages', badge: `${state.frenchStreak}d` },
    { key: 'planner', label: 'AI Planner', icon: 'calendar', badge: '' },
    { key: 'assistant', label: 'AI Assistant', icon: 'sparkles', badge: '' },
    { key: 'progress', label: 'Progress', icon: 'chart', badge: overdueBadge ? overdueBadge : '', alert: overdueBadge > 0 }
  ];

  const headerHtml = `
    <header class="top-header">
      <div class="header-left">
        <div class="header-icon-circle">${icon(meta.icon, 20)}</div>
        <div class="header-title-group">
          <h1 class="header-title">${escapeHtml(meta.title)}</h1>
          <span class="header-status-pill ${pill.cls}">${icon(pill.icon, 13)} ${escapeHtml(pill.text)}</span>
        </div>
      </div>
      <div class="header-actions">
        <span class="header-meta-date">MON · 28 DEC 2026</span>
        <button type="button" class="icon-action-btn is-blue" data-action="open-modal" title="Quick Add Task or Block" aria-label="Quick Add">
          ${icon('plus', 20)}
        </button>
        <button type="button" class="icon-action-btn is-orange ${state.compactMode ? 'is-active' : ''}" data-action="toggle-compact" title="Toggle compact card layout" aria-label="Toggle compact mode">
          ${icon('collapse', 18)}
        </button>
      </div>
    </header>
  `;

  const navHtml = `
    <nav class="nav-bar-wrap" aria-label="Primary navigation">
      <div class="nav-tabs">
        ${navItems.map(item => `
          <button type="button" class="nav-tab ${state.activeView === item.key ? 'is-active' : ''}" data-action="nav" data-view="${item.key}">
            ${icon(item.icon, 15)}
            <span>${escapeHtml(item.label)}</span>
            ${item.badge !== '' ? `<span class="nav-tab-badge ${item.alert ? 'is-alert' : ''}">${escapeHtml(item.badge)}</span>` : ''}
          </button>
        `).join('')}
      </div>
      <div class="nav-brand-mini">
        <span class="nav-brand-dot"></span>
        <span>FocusGrid</span>
      </div>
    </nav>
  `;

  let bodyHtml = '';
  if (state.activeView === 'dashboard') bodyHtml = renderDashboardView(state, searchQuery);
  else if (state.activeView === 'projects') bodyHtml = renderProjectsView(state);
  else if (state.activeView === 'study') bodyHtml = renderStudyView(state);
  else if (state.activeView === 'french') bodyHtml = renderFrenchView(state, cardFlipped, grammarChoice);
  else if (state.activeView === 'planner') bodyHtml = renderPlannerView(state, focusTimer);
  else if (state.activeView === 'assistant') bodyHtml = renderAssistantView(state);
  else if (state.activeView === 'progress') bodyHtml = renderProgressView(state);

  const root = document.getElementById('app-root');
  root.innerHTML = `${headerHtml}${navHtml}<main>${bodyHtml}</main>`;

  // Re-focus search input gently if actively searching
  if (state.activeView === 'dashboard' && searchQuery) {
    const si = document.getElementById('dash-search');
    if (si) {
      si.focus();
      si.setSelectionRange(si.value.length, si.value.length);
    }
  }

  // Auto-scroll chat to bottom
  if (state.activeView === 'assistant') {
    const cm = document.getElementById('chat-messages');
    if (cm) cm.scrollTop = cm.scrollHeight;
  }

  saveState(state);
}

/* --------------------------------------------------------------------------
   Slide-Over Detail Drawer (Tasks, Projects, Study Modules)
   -------------------------------------------------------------------------- */
function openDrawer(kind, id) {
  drawerTarget = { kind, id };
  const backdrop = document.getElementById('drawer-backdrop');
  const drawer = document.getElementById('drawer-content');
  if (!backdrop || !drawer) return;

  let html = '';
  if (kind === 'task') {
    const t = state.tasks.find(x => x.id === id);
    if (!t) return;
    const sm = statusMeta(t.status);
    const pm = priorityMeta(t.priority);
    html = `
      <div class="drawer-head">
        <div>
          <span class="card-code">#${escapeHtml(t.id)} · ${escapeHtml(t.module)}</span>
          <h2 style="font-size:1.1rem;font-weight:700;color:#fff;margin-top:2px;">${escapeHtml(t.title)}</h2>
        </div>
        <button type="button" class="icon-action-btn is-orange" style="width:34px;height:34px;" data-action="close-drawer" aria-label="Close">${icon('close', 16)}</button>
      </div>
      <div class="drawer-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="badge ${sm.badgeClass}">${icon(sm.icon, 12)} ${escapeHtml(sm.label)}</span>
          <span class="badge ${pm.badgeClass}">${escapeHtml(pm.label)}</span>
          <span class="badge badge-normal">${escapeHtml(t.context)}</span>
        </div>

        <div class="form-grid-2">
          <label class="field">
            <span class="field-label">Status</span>
            <select class="select" id="drawer-status">
              <option value="active" ${t.status === 'active' ? 'selected' : ''}>Active</option>
              <option value="in-progress" ${t.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
              <option value="overdue" ${t.status === 'overdue' ? 'selected' : ''}>Overdue</option>
              <option value="ai-recommended" ${t.status === 'ai-recommended' ? 'selected' : ''}>AI Recommended</option>
              <option value="completed" ${t.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Priority</span>
            <select class="select" id="drawer-priority">
              <option value="normal" ${t.priority === 'normal' ? 'selected' : ''}>Normal Priority</option>
              <option value="high" ${t.priority === 'high' ? 'selected' : ''}>High Priority</option>
            </select>
          </label>
        </div>

        <div class="progress-wrap">
          <div class="progress-head"><span>Completion Progress</span><span class="mono" style="font-weight:700;color:#fff;">${t.progress}%</span></div>
          <div class="progress-track"><div class="progress-fill ${sm.progressColor}" style="width:${t.progress}%"></div></div>
        </div>

        <div class="field">
          <span class="field-label">Subtasks (${t.subtasks.filter(s => s.done).length}/${t.subtasks.length})</span>
          <div class="panel-list">
            ${t.subtasks.map((st, idx) => `
              <div class="checklist-item ${st.done ? 'is-done' : ''}" data-action="toggle-subtask" data-idx="${idx}">
                <span class="check-box">${icon('check', 12)}</span>
                <span class="checklist-text" style="font-size:0.85rem;">${escapeHtml(st.text)}</span>
              </div>
            `).join('')}
          </div>
          <form id="drawer-add-sub" style="display:flex;gap:8px;margin-top:8px;">
            <input id="new-sub-text" class="input" type="text" placeholder="Add a subtask..." />
            <button type="submit" class="btn btn-primary btn-sm" style="height:38px;">Add</button>
          </form>
        </div>

        <label class="field">
          <span class="field-label">Notes</span>
          <textarea id="drawer-notes" class="textarea">${escapeHtml(t.notes)}</textarea>
        </label>
      </div>
      <div class="drawer-foot">
        <button type="button" class="btn btn-coral-soft btn-sm" data-action="delete-task" data-id="${escapeHtml(t.id)}">${icon('trash', 13)} Delete</button>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-green-soft btn-sm" data-action="complete-task" data-id="${escapeHtml(t.id)}">${icon('check', 13)} Mark Done</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="save-drawer">Save Changes</button>
        </div>
      </div>
    `;
  } else if (kind === 'project') {
    const p = state.projects.find(x => x.id === id);
    if (!p) return;
    const sm = statusMeta(p.status);
    html = `
      <div class="drawer-head">
        <div>
          <span class="card-code">#${escapeHtml(p.id)} · ${escapeHtml(p.category)}</span>
          <h2 style="font-size:1.1rem;font-weight:700;color:#fff;margin-top:2px;">${escapeHtml(p.title)}</h2>
        </div>
        <button type="button" class="icon-action-btn is-orange" style="width:34px;height:34px;" data-action="close-drawer" aria-label="Close">${icon('close', 16)}</button>
      </div>
      <div class="drawer-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="badge ${sm.badgeClass}">${icon(sm.icon, 12)} ${escapeHtml(sm.label)}</span>
          <span class="badge badge-normal">Due ${escapeHtml(p.deadline)}</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-head"><span>Project Completion</span><span class="mono" style="font-weight:700;color:#fff;">${p.progress}%</span></div>
          <div class="progress-track"><div class="progress-fill ${sm.progressColor}" style="width:${p.progress}%"></div></div>
        </div>
        <div class="field">
          <span class="field-label">Milestones (${p.milestones.filter(m => m.done).length}/${p.milestones.length})</span>
          <div class="panel-list">
            ${p.milestones.map((m, idx) => `
              <div class="checklist-item ${m.done ? 'is-done' : ''}" data-action="toggle-milestone" data-idx="${idx}">
                <span class="check-box">${icon('check', 12)}</span>
                <span class="checklist-text" style="font-size:0.86rem;">${escapeHtml(m.text)}</span>
              </div>
            `).join('')}
          </div>
          <form id="drawer-add-sub" style="display:flex;gap:8px;margin-top:8px;">
            <input id="new-sub-text" class="input" type="text" placeholder="Add milestone..." />
            <button type="submit" class="btn btn-primary btn-sm" style="height:38px;">Add</button>
          </form>
        </div>
      </div>
      <div class="drawer-foot">
        <span class="section-sub">Checking milestones updates completion live</span>
        <button type="button" class="btn btn-primary btn-sm" data-action="close-drawer">Done</button>
      </div>
    `;
  } else if (kind === 'course') {
    const c = state.courses.find(x => x.id === id);
    if (!c) return;
    const sm = statusMeta(c.status);
    html = `
      <div class="drawer-head">
        <div>
          <span class="card-code">#${escapeHtml(c.id)} · ${escapeHtml(c.instructor)}</span>
          <h2 style="font-size:1.1rem;font-weight:700;color:#fff;margin-top:2px;">${escapeHtml(c.title)}</h2>
        </div>
        <button type="button" class="icon-action-btn is-orange" style="width:34px;height:34px;" data-action="close-drawer" aria-label="Close">${icon('close', 16)}</button>
      </div>
      <div class="drawer-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="badge ${sm.badgeClass}">${icon(sm.icon, 12)} ${escapeHtml(sm.label)}</span>
          <span class="badge badge-high">Exam ${escapeHtml(c.nextExam)}</span>
          <span class="badge badge-normal">${c.hoursLogged}h logged</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-head"><span>Syllabus Mastery</span><span class="mono" style="font-weight:700;color:#fff;">${c.progress}%</span></div>
          <div class="progress-track"><div class="progress-fill ${sm.progressColor}" style="width:${c.progress}%"></div></div>
        </div>
        <div class="field">
          <span class="field-label">Study Topics & Revision Checklist</span>
          <div class="panel-list">
            ${c.topics.map((tp, idx) => `
              <div class="checklist-item ${tp.done ? 'is-done' : ''}" data-action="toggle-topic" data-idx="${idx}">
                <span class="check-box">${icon('check', 12)}</span>
                <span class="checklist-text" style="font-size:0.86rem;">${escapeHtml(tp.text)}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="compact-row">
          <div>
            <div class="row-title">Log Revision Session</div>
            <div class="row-sub">Adds +1.0h focused time to this subject</div>
          </div>
          <button type="button" class="btn btn-orange btn-sm" data-action="log-study-hour" data-id="${escapeHtml(c.id)}">+1.0h</button>
        </div>
      </div>
      <div class="drawer-foot">
        <button type="button" class="btn btn-ghost btn-sm" data-action="nav-from-drawer" data-view="planner">${icon('calendar', 13)} Schedule Revision</button>
        <button type="button" class="btn btn-primary btn-sm" data-action="close-drawer">Done</button>
      </div>
    `;
  }

  drawer.innerHTML = html;
  backdrop.classList.add('is-open');
}

function closeDrawer() {
  drawerTarget = null;
  document.getElementById('drawer-backdrop')?.classList.remove('is-open');
}

function openModal() {
  document.getElementById('modal-backdrop')?.classList.add('is-open');
  setTimeout(() => document.getElementById('quick-title')?.focus(), 60);
}

function closeModal() {
  document.getElementById('modal-backdrop')?.classList.remove('is-open');
}

/* --------------------------------------------------------------------------
   Smart State-Aware AI Assistant Response Engine
   -------------------------------------------------------------------------- */
function buildAiReply(prompt) {
  const lower = prompt.toLowerCase();
  const overdue = state.tasks.filter(t => t.status === 'overdue');
  const inProg = state.tasks.filter(t => t.status === 'in-progress');
  const urgentExams = state.courses.filter(c => c.daysToExam <= 14).sort((a, b) => a.daysToExam - b.daysToExam);
  const activeProj = state.projects.filter(p => p.status !== 'completed').sort((a, b) => a.daysLeft - b.daysLeft);

  if (lower.includes('overdue')) {
    return {
      text: overdue.length
        ? `You currently have ${overdue.length} overdue item(s). Clearing DB-301 first protects your upcoming exam and unlocks your evening slot.`
        : 'Great news — you have zero overdue items right now. Stay focused on your active study and project blocks.',
      items: overdue.map(t => ({ label: t.title, meta: t.dueLabel, tone: 'coral' })),
      actions: [{ label: 'Open AI Planner', nav: 'planner' }, { label: 'View Study', nav: 'study' }]
    };
  }
  if (lower.includes('french') || lower.includes('b2')) {
    const nextWord = state.frenchVocab.find(v => !v.mastered) || state.frenchVocab[0];
    return {
      text: `Your French streak is at ${state.frenchStreak} days (${state.frenchXP} XP). Try using "${nextWord.word}" (${nextWord.meaning}) in a sentence tonight. Example: "${nextWord.example}"`,
      items: [
        { label: `Focus word: ${nextWord.word}`, meta: nextWord.type, tone: 'cyan' },
        { label: `Pending activities`, meta: `${state.frenchActivities.filter(a => !a.done).length} left`, tone: 'orange' }
      ],
      actions: [{ label: 'Open French Deck', nav: 'french' }]
    };
  }
  if (lower.includes('project')) {
    return {
      text: `Here is your recommended project execution order ranked by deadline urgency and remaining milestone effort:`,
      items: activeProj.slice(0, 3).map(p => ({ label: p.title, meta: `${p.progress}% · ${p.daysLeft < 0 ? Math.abs(p.daysLeft) + 'd late' : p.daysLeft + 'd left'}`, tone: p.daysLeft < 0 ? 'coral' : 'orange' })),
      actions: [{ label: 'Manage Projects', nav: 'projects' }]
    };
  }
  if (lower.includes('exam') || lower.includes('ready')) {
    return {
      text: `Your closest upcoming exams need targeted active recall. Database Internals (DB-301) is the highest leverage subject this week.`,
      items: urgentExams.slice(0, 3).map(c => ({ label: c.title, meta: `${c.progress}% · ${c.daysToExam}d`, tone: c.progress < 65 ? 'coral' : 'green' })),
      actions: [{ label: 'Open Study Modules', nav: 'study' }]
    };
  }
  if (lower.includes('evening') || lower.includes('plan') || lower.includes('schedule')) {
    return {
      text: `Here is an energy-balanced evening sequence for Monday, Dec 28 so you finish strong without burnout:`,
      items: [
        { label: '15:45–16:45 · DB-301 B-Tree Catch-Up', meta: 'High Focus', tone: 'coral' },
        { label: '17:00–17:35 · French Listening Shadowing', meta: 'Streak Save', tone: 'orange' },
        { label: '19:45–20:20 · TCP Active Recall', meta: 'Light Review', tone: 'cyan' }
      ],
      actions: [{ label: 'Open Full Timeline', nav: 'planner' }]
    };
  }
  return {
    text: `You have ${inProg.length} active focus items, ${overdue.length} overdue, and ${state.courses.filter(c => c.revisionDue).length} subjects queued for spaced repetition. Want me to rebalance your schedule or jump into a French drill?`,
    items: [
      { label: 'In Progress', meta: `${inProg.length} items`, tone: 'orange' },
      { label: 'Projects Active', meta: `${activeProj.length} tracks`, tone: 'green' }
    ],
    actions: [{ label: 'AI Daily Planner', nav: 'planner' }, { label: 'French Learning', nav: 'french' }]
  };
}

function sendChat(promptText) {
  const clean = promptText.trim();
  if (!clean) return;
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  state.chatMessages.push({ id: `U-${Date.now()}`, role: 'user', time: timeStr, text: clean });
  const reply = buildAiReply(clean);
  state.chatMessages.push({ id: `A-${Date.now() + 1}`, role: 'assistant', time: timeStr, ...reply });
  renderApp();
}

function speakFrench(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'fr-FR';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
    showToast('Playing French pronunciation (fr-FR)', 'cyan');
  } else {
    showToast('Speech playback not supported in this browser', 'orange');
  }
}

/* --------------------------------------------------------------------------
   Global Delegated Events
   -------------------------------------------------------------------------- */
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-action]');
  if (!trigger) {
    if (e.target.id === 'drawer-backdrop') closeDrawer();
    if (e.target.id === 'modal-backdrop') closeModal();
    return;
  }

  const action = trigger.dataset.action;

  if (action === 'nav') {
    state.activeView = trigger.dataset.view;
    renderApp();
  } else if (action === 'nav-from-drawer') {
    closeDrawer();
    state.activeView = trigger.dataset.view;
    renderApp();
  } else if (action === 'dash-filter') {
    state.dashboardFilter = trigger.dataset.filter;
    renderApp();
  } else if (action === 'proj-filter') {
    state.projectsFilter = trigger.dataset.filter;
    renderApp();
  } else if (action === 'study-filter') {
    state.studyFilter = trigger.dataset.filter;
    renderApp();
  } else if (action === 'toggle-compact') {
    state.compactMode = !state.compactMode;
    showToast(state.compactMode ? 'Compact card layout enabled' : 'Standard card layout restored', 'orange');
    renderApp();
  } else if (action === 'open-task') {
    openDrawer('task', trigger.dataset.id);
  } else if (action === 'open-project') {
    openDrawer('project', trigger.dataset.id);
  } else if (action === 'open-course') {
    openDrawer('course', trigger.dataset.id);
  } else if (action === 'close-drawer') {
    closeDrawer();
  } else if (action === 'open-modal') {
    openModal();
  } else if (action === 'close-modal') {
    closeModal();
  } else if (action === 'toggle-subtask' && drawerTarget?.kind === 'task') {
    const t = state.tasks.find(x => x.id === drawerTarget.id);
    if (!t) return;
    const idx = Number(trigger.dataset.idx);
    t.subtasks[idx].done = !t.subtasks[idx].done;
    const done = t.subtasks.filter(s => s.done).length;
    t.progress = t.subtasks.length ? Math.round((done / t.subtasks.length) * 100) : t.progress;
    if (t.progress === 100) { t.status = 'completed'; t.dueLabel = 'completed'; }
    else if (t.status === 'completed') { t.status = 'in-progress'; t.dueLabel = 'today'; }
    openDrawer('task', t.id);
    renderApp();
  } else if (action === 'save-drawer' && drawerTarget?.kind === 'task') {
    const t = state.tasks.find(x => x.id === drawerTarget.id);
    if (!t) return;
    t.status = document.getElementById('drawer-status').value;
    t.priority = document.getElementById('drawer-priority').value;
    t.notes = document.getElementById('drawer-notes').value;
    if (t.status === 'completed') { t.progress = 100; t.dueLabel = 'completed'; }
    closeDrawer();
    showToast(`Saved changes to #${t.id}`, 'green');
    renderApp();
  } else if (action === 'complete-task') {
    const t = state.tasks.find(x => x.id === trigger.dataset.id);
    if (!t) return;
    t.status = 'completed';
    t.progress = 100;
    t.dueLabel = 'completed';
    t.subtasks.forEach(s => { s.done = true; });
    closeDrawer();
    showToast(`Completed "${t.title.slice(0, 32)}..."`, 'green');
    renderApp();
  } else if (action === 'delete-task') {
    state.tasks = state.tasks.filter(x => x.id !== trigger.dataset.id);
    closeDrawer();
    showToast('Item removed from workspace', 'orange');
    renderApp();
  } else if (action === 'toggle-milestone' && drawerTarget?.kind === 'project') {
    const p = state.projects.find(x => x.id === drawerTarget.id);
    if (!p) return;
    const idx = Number(trigger.dataset.idx);
    p.milestones[idx].done = !p.milestones[idx].done;
    const done = p.milestones.filter(m => m.done).length;
    p.progress = Math.round((done / Math.max(1, p.milestones.length)) * 100);
    if (p.progress === 100) p.status = 'completed';
    else if (p.status === 'completed') p.status = 'in-progress';
    openDrawer('project', p.id);
    renderApp();
  } else if (action === 'toggle-topic' && drawerTarget?.kind === 'course') {
    const c = state.courses.find(x => x.id === drawerTarget.id);
    if (!c) return;
    const idx = Number(trigger.dataset.idx);
    c.topics[idx].done = !c.topics[idx].done;
    const done = c.topics.filter(t => t.done).length;
    c.progress = Math.round((done / Math.max(1, c.topics.length)) * 100);
    if (c.progress === 100) { c.status = 'completed'; c.revisionDue = false; }
    else if (c.status === 'completed') c.status = 'in-progress';
    openDrawer('course', c.id);
    renderApp();
  } else if (action === 'log-study-hour') {
    const c = state.courses.find(x => x.id === trigger.dataset.id);
    if (!c) return;
    c.hoursLogged = Number((c.hoursLogged + 1).toFixed(1));
    showToast(`Logged +1.0h for ${c.title}`, 'green');
    openDrawer('course', c.id);
    renderApp();
  } else if (action === 'french-flip') {
    cardFlipped = !cardFlipped;
    renderApp();
  } else if (action === 'french-next') {
    cardFlipped = false;
    state.frenchVocabIndex = (state.frenchVocabIndex + 1) % state.frenchVocab.length;
    renderApp();
  } else if (action === 'french-prev') {
    cardFlipped = false;
    state.frenchVocabIndex = (state.frenchVocabIndex - 1 + state.frenchVocab.length) % state.frenchVocab.length;
    renderApp();
  } else if (action === 'french-mark') {
    const isMastered = trigger.dataset.mastered === 'true';
    const cur = state.frenchVocab[state.frenchVocabIndex % state.frenchVocab.length];
    if (isMastered && !cur.mastered) state.frenchXP += 15;
    cur.mastered = isMastered;
    cardFlipped = false;
    showToast(isMastered ? `Mastered "${cur.word}" (+15 XP)` : `Queued "${cur.word}" for review`, isMastered ? 'green' : 'orange');
    state.frenchVocabIndex = (state.frenchVocabIndex + 1) % state.frenchVocab.length;
    renderApp();
  } else if (action === 'french-speak') {
    speakFrench(trigger.dataset.text);
  } else if (action === 'grammar-answer') {
    if (grammarChoice !== null) return;
    const choice = Number(trigger.dataset.index);
    const cur = state.frenchGrammar[state.frenchGrammarIndex % state.frenchGrammar.length];
    grammarChoice = choice;
    state.frenchGrammarAttempts += 1;
    if (choice === cur.answer) {
      state.frenchGrammarScore += 1;
      state.frenchXP += 20;
    }
    renderApp();
  } else if (action === 'grammar-next') {
    grammarChoice = null;
    state.frenchGrammarIndex = (state.frenchGrammarIndex + 1) % state.frenchGrammar.length;
    renderApp();
  } else if (action === 'french-toggle-act') {
    const act = state.frenchActivities.find(a => a.id === trigger.dataset.id);
    if (!act) return;
    act.done = !act.done;
    if (act.done) state.frenchXP += 30;
    showToast(act.done ? 'French activity completed (+30 XP)' : 'Marked pending again', act.done ? 'green' : 'orange');
    renderApp();
  } else if (action === 'planner-toggle') {
    const b = state.plannerBlocks.find(x => x.id === trigger.dataset.id);
    if (!b) return;
    b.status = b.status === 'completed' ? 'active' : 'completed';
    showToast(b.status === 'completed' ? 'Time block completed' : 'Block reopened', 'green');
    renderApp();
  } else if (action === 'planner-regen') {
    state.plannerBlocks.sort((a, b) => (a.status === 'completed') - (b.status === 'completed'));
    showToast('AI rebalanced remaining blocks by urgency & focus curve', 'cyan');
    renderApp();
  } else if (action === 'timer-load') {
    const mins = Math.min(90, Math.max(5, Number(trigger.dataset.mins) || 25));
    focusTimer.label = trigger.dataset.title;
    focusTimer.duration = mins * 60;
    focusTimer.remaining = mins * 60;
    focusTimer.running = true;
    showToast(`Timer started: ${mins}m`, 'orange');
    renderApp();
  } else if (action === 'timer-toggle') {
    focusTimer.running = !focusTimer.running;
    renderApp();
  } else if (action === 'timer-reset') {
    focusTimer.running = false;
    focusTimer.remaining = focusTimer.duration;
    renderApp();
  } else if (action === 'chat-suggest') {
    sendChat(trigger.dataset.prompt);
  } else if (action === 'chat-clear') {
    state.chatMessages = [state.chatMessages[0]];
    showToast('Conversation cleared', 'cyan');
    renderApp();
  } else if (action === 'progress-range') {
    state.progressRange = trigger.dataset.range;
    renderApp();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'dash-search') {
    searchQuery = e.target.value;
    renderApp();
  }
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'chat-form') {
    e.preventDefault();
    const inp = document.getElementById('chat-input');
    if (inp && inp.value.trim()) {
      sendChat(inp.value);
    }
  } else if (e.target.id === 'quick-add-form') {
    e.preventDefault();
    const title = document.getElementById('quick-title').value.trim();
    const module = document.getElementById('quick-module').value;
    const priority = document.getElementById('quick-priority').value;
    const status = document.getElementById('quick-status').value;
    const context = document.getElementById('quick-context').value.trim() || 'Personal Workspace';
    if (!title) return;

    const prefix = module === 'Projects' ? 'PRJ' : (module === 'Study' ? 'STD' : (module === 'French' ? 'FR' : 'TSK'));
    const num = Math.floor(180 + Math.random() * 800);
    state.tasks.unshift({
      id: `${prefix}-${num}`,
      title,
      module,
      context,
      status,
      priority,
      owner: 'you.workspace',
      tagExtra: module === 'French' ? 'B2' : '+1',
      tagRole: 'YOU',
      dueLabel: 'Today',
      elapsedSec: 0,
      progress: status === 'completed' ? 100 : 10,
      todayFocus: true,
      notes: 'Created via Quick Add.',
      subtasks: [{ text: 'Outline first deliverable', done: false }]
    });
    e.target.reset();
    closeModal();
    state.activeView = 'dashboard';
    state.dashboardFilter = 'focus';
    showToast(`Added "${title.slice(0, 30)}" to your dashboard`, 'green');
    renderApp();
  } else if (e.target.id === 'drawer-add-sub' && drawerTarget) {
    e.preventDefault();
    const inp = document.getElementById('new-sub-text');
    const txt = inp?.value.trim();
    if (!txt) return;
    if (drawerTarget.kind === 'task') {
      const t = state.tasks.find(x => x.id === drawerTarget.id);
      if (t) {
        t.subtasks.push({ text: txt, done: false });
        const done = t.subtasks.filter(s => s.done).length;
        t.progress = Math.round((done / t.subtasks.length) * 100);
        openDrawer('task', t.id);
      }
    } else if (drawerTarget.kind === 'project') {
      const p = state.projects.find(x => x.id === drawerTarget.id);
      if (p) {
        p.milestones.push({ text: txt, done: false });
        const done = p.milestones.filter(m => m.done).length;
        p.progress = Math.round((done / p.milestones.length) * 100);
        openDrawer('project', p.id);
      }
    }
    renderApp();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDrawer();
    closeModal();
  }
});

// Live 1-second timer tick for active card elapsed counters & Pomodoro focus timer
setInterval(() => {
  state.tasks.forEach(t => {
    if (t.status === 'in-progress' || t.status === 'active') {
      t.elapsedSec += 1;
      const el = document.querySelector(`[data-timer-id="${t.id}"] span`);
      if (el) el.textContent = formatDuration(t.elapsedSec);
    }
  });
  if (focusTimer.running && focusTimer.remaining > 0) {
    focusTimer.remaining -= 1;
    const disp = document.getElementById('focus-timer-display');
    if (disp) {
      const mm = String(Math.floor(focusTimer.remaining / 60)).padStart(2, '0');
      const ss = String(focusTimer.remaining % 60).padStart(2, '0');
      disp.textContent = `${mm}:${ss}`;
    }
    if (focusTimer.remaining === 0) {
      focusTimer.running = false;
      showToast('Focus session completed! Take a short break.', 'green');
      renderApp();
    }
  }
}, 1000);

// Boot application
renderApp();
