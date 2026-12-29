/* ==========================================================================
   FOCUSGRID — DATA STORE & SEED DATA (localStorage persisted)
   100% Personal Productivity & Learning Assistant domain
   ========================================================================== */

const STORAGE_KEY = 'focusgrid_state_v2';

const DEFAULT_STATE = {
  activeView: 'dashboard',
  dashboardFilter: 'focus',
  projectsFilter: 'all',
  studyFilter: 'all',
  compactMode: false,
  progressRange: 'weekly',
  frenchStreak: 14,
  frenchXP: 640,
  frenchVocabIndex: 0,
  frenchGrammarIndex: 0,
  frenchGrammarScore: 4,
  frenchGrammarAttempts: 5,

  // Unified Daily Tasks / Priorities (shown on Dashboard)
  tasks: [
    {
      id: 'TSK-173',
      title: 'Finalize Distributed Systems Raft consensus lab report',
      module: 'Study',
      context: 'CS-402 · Lab 04',
      status: 'in-progress',
      priority: 'high',
      owner: 'academic.focus',
      tagExtra: '+3',
      tagRole: 'YOU',
      dueLabel: '18:30 today',
      elapsedSec: 2 * 3600 + 24 * 60 + 18,
      progress: 68,
      todayFocus: true,
      notes: 'Include leader election timing diagrams and benchmark table from 3-node cluster tests.',
      subtasks: [
        { text: 'Plot election latency chart', done: true },
        { text: 'Verify log replication edge cases', done: true },
        { text: 'Write failure recovery analysis section', done: false }
      ]
    },
    {
      id: 'PRJ-164',
      title: 'Build dark-theme analytics exporter for FocusGrid API',
      module: 'Projects',
      context: 'FocusGrid · Sprint 3',
      status: 'in-progress',
      priority: 'normal',
      owner: 'side.project',
      tagExtra: '+2',
      tagRole: 'YOU',
      dueLabel: 'Tomorrow 12:00',
      elapsedSec: 5 * 3600 + 11 * 60 + 42,
      progress: 55,
      todayFocus: true,
      notes: 'Export weekly JSON & CSV study metrics with date range selectors.',
      subtasks: [
        { text: 'Define export payload schema', done: true },
        { text: 'Implement CSV download helper', done: false },
        { text: 'Add summary totals row', done: false }
      ]
    },
    {
      id: 'FR-108',
      title: 'Complete B2 French subjunctive & daily vocabulary drill',
      module: 'French',
      context: 'DELF B2 · Unit 6',
      status: 'completed',
      priority: 'high',
      owner: 'french.daily',
      tagExtra: 'B2',
      tagRole: 'YOU',
      dueLabel: 'completed',
      elapsedSec: 0,
      progress: 100,
      todayFocus: true,
      notes: 'Reviewed 12 new idiomatic connectors and completed oral shadowing.',
      subtasks: [
        { text: 'Master 8 vocabulary flashcards', done: true },
        { text: 'Score ≥ 80% on grammar drill', done: true },
        { text: 'Listen to 5-minute RFI excerpt', done: true }
      ]
    },
    {
      id: 'STD-103',
      title: 'Linear Algebra midterm eigenvalue practice set',
      module: 'Study',
      context: 'MATH-214 · Room B12',
      status: 'completed',
      priority: 'normal',
      owner: 'exam.prep',
      tagExtra: '+1',
      tagRole: 'YOU',
      dueLabel: 'completed',
      elapsedSec: 0,
      progress: 100,
      todayFocus: true,
      notes: 'Completed problems 1–14 covering diagonalization and symmetric matrices.',
      subtasks: [
        { text: 'Characteristic polynomial drills', done: true },
        { text: 'Orthogonal diagonalization proof', done: true }
      ]
    },
    {
      id: 'STD-100',
      title: 'Re-index SQL B-Tree internals cheat sheet before lab quiz',
      module: 'Study',
      context: 'DB-301 · Revision',
      status: 'overdue',
      priority: 'high',
      owner: 'exam.prep',
      tagExtra: '+1',
      tagRole: 'YOU',
      dueLabel: 'overdue 3h',
      elapsedSec: 22 * 3600 + 22 * 60 + 10,
      progress: 35,
      todayFocus: true,
      notes: 'Priority catch-up block scheduled at 16:45 by AI Planner.',
      subtasks: [
        { text: 'Compare clustered vs non-clustered lookup', done: true },
        { text: 'Trace page split algorithm', done: false },
        { text: 'Complete 6 practice quiz queries', done: false }
      ]
    },
    {
      id: 'AI-093',
      title: 'Spaced repetition review: Network TCP congestion control',
      module: 'Study',
      context: 'AI Suggested · 35m',
      status: 'ai-recommended',
      priority: 'normal',
      owner: 'ai.coach',
      tagExtra: 'AI',
      tagRole: 'YOU',
      dueLabel: '20:15 window',
      elapsedSec: 42 * 60 + 15,
      progress: 20,
      todayFocus: true,
      notes: 'Memory retention predicted to dip below 72% tomorrow without a quick review.',
      subtasks: [
        { text: 'Contrast AIMD vs CUBIC curves', done: false },
        { text: 'Solve 2 RTT window math exercises', done: false }
      ]
    },
    {
      id: 'PRJ-089',
      title: 'Write README architecture diagram for Portfolio Redesign',
      module: 'Projects',
      context: 'Portfolio v3 · Docs',
      status: 'active',
      priority: 'normal',
      owner: 'personal.brand',
      tagExtra: '+2',
      tagRole: 'YOU',
      dueLabel: 'Jan 02, 2027',
      elapsedSec: 3 * 3600 + 50 * 60,
      progress: 40,
      todayFocus: false,
      notes: 'Document responsive grid tokens and Lighthouse performance targets.',
      subtasks: [
        { text: 'Export system flow diagram', done: false },
        { text: 'Add setup commands', done: true }
      ]
    },
    {
      id: 'FR-084',
      title: 'Shadow podcast transcript: La transition numérique',
      module: 'French',
      context: 'Listening · 15m',
      status: 'active',
      priority: 'normal',
      owner: 'french.daily',
      tagExtra: 'B2',
      tagRole: 'YOU',
      dueLabel: 'Dec 29, 2026',
      elapsedSec: 1 * 3600 + 12 * 60,
      progress: 15,
      todayFocus: false,
      notes: 'Focus on liaison patterns and intonation during formal arguments.',
      subtasks: [
        { text: 'First listen without subtitles', done: false },
        { text: 'Highlight 5 new expressions', done: false }
      ]
    },
    {
      id: 'PRJ-077',
      title: 'Deploy automated weekly backup script for study notes',
      module: 'Projects',
      context: 'DevOps · Vault',
      status: 'completed',
      priority: 'normal',
      owner: 'automation',
      tagExtra: 'OK',
      tagRole: 'YOU',
      dueLabel: 'completed',
      elapsedSec: 0,
      progress: 100,
      todayFocus: false,
      notes: 'Verified cron execution and SHA checksum archive on Sunday night.',
      subtasks: [
        { text: 'Write rsync + gzip script', done: true },
        { text: 'Test archive restore', done: true }
      ]
    }
  ],

  // Projects Module
  projects: [
    {
      id: 'PRJ-01',
      title: 'FocusGrid Personal Knowledge Hub',
      category: 'Web Engineering',
      status: 'in-progress',
      priority: 'high',
      deadline: 'Jan 06, 2027',
      daysLeft: 9,
      owner: 'solo.build',
      progress: 72,
      milestones: [
        { text: 'Design system & dark navy tokens', done: true },
        { text: 'Dashboard & unified KPI filtering', done: true },
        { text: 'AI Daily Planner timeline sync', done: true },
        { text: 'JSON/CSV analytics exporter', done: false },
        { text: 'Offline service worker cache', done: false }
      ]
    },
    {
      id: 'PRJ-02',
      title: 'Distributed KV Store Capstone',
      category: 'Systems Research',
      status: 'in-progress',
      priority: 'high',
      deadline: 'Jan 12, 2027',
      daysLeft: 15,
      owner: 'team.alpha',
      progress: 60,
      milestones: [
        { text: 'TCP RPC transport layer', done: true },
        { text: 'Raft leader election protocol', done: true },
        { text: 'Snapshot compaction', done: false },
        { text: 'Chaos test suite', done: false },
        { text: 'Final technical report', done: true }
      ]
    },
    {
      id: 'PRJ-03',
      title: 'DELF B2 Exam Prep Portfolio',
      category: 'Language Goal',
      status: 'ai-recommended',
      priority: 'high',
      deadline: 'Feb 18, 2027',
      daysLeft: 52,
      owner: 'french.track',
      progress: 48,
      milestones: [
        { text: '500 core B2 vocabulary deck', done: true },
        { text: 'Argumentative essay templates', done: true },
        { text: '10 mock listening papers', done: false },
        { text: 'Oral debate recordings (x5)', done: false }
      ]
    },
    {
      id: 'PRJ-04',
      title: 'Developer Portfolio v3 Redesign',
      category: 'Design & Frontend',
      status: 'active',
      priority: 'normal',
      deadline: 'Jan 20, 2027',
      daysLeft: 23,
      owner: 'personal.brand',
      progress: 40,
      milestones: [
        { text: 'Wireframes & case study copy', done: true },
        { text: 'Interactive project showcase', done: false },
        { text: 'Accessibility & mobile polish', done: false },
        { text: 'Custom domain deployment', done: true }
      ]
    },
    {
      id: 'PRJ-05',
      title: 'Habit & Sleep Metrics CLI',
      category: 'Automation',
      status: 'overdue',
      priority: 'normal',
      deadline: 'Dec 26, 2026',
      daysLeft: -2,
      owner: 'side.tool',
      progress: 65,
      milestones: [
        { text: 'SQLite schema & logger', done: true },
        { text: 'Weekly summary formatter', done: true },
        { text: 'Fix timezone rollover bug', done: false }
      ]
    },
    {
      id: 'PRJ-06',
      title: 'Algorithm Patterns Notebook',
      category: 'Career Prep',
      status: 'completed',
      priority: 'normal',
      deadline: 'Dec 20, 2026',
      daysLeft: 0,
      owner: 'interview.prep',
      progress: 100,
      milestones: [
        { text: 'Dynamic programming templates', done: true },
        { text: 'Graph shortest-path gallery', done: true },
        { text: 'Sliding window cheatsheet', done: true }
      ]
    }
  ],

  // Study Module
  courses: [
    {
      id: 'CS-402',
      title: 'Distributed Systems',
      instructor: 'Prof. H. Mansouri',
      type: 'Lab + Lecture',
      status: 'in-progress',
      priority: 'high',
      progress: 78,
      hoursLogged: 19.5,
      nextExam: 'Jan 14, 2027',
      daysToExam: 17,
      labsDone: 4,
      labsTotal: 5,
      revisionDue: true,
      topics: [
        { text: 'Logical clocks & Lamport timestamps', done: true },
        { text: 'Raft consensus leader election', done: true },
        { text: 'Two-phase commit & Paxos comparison', done: false },
        { text: 'Lab 04 performance benchmark', done: false }
      ]
    },
    {
      id: 'DB-301',
      title: 'Database Internals',
      instructor: 'Prof. S. Benali',
      type: 'Exam Revision',
      status: 'overdue',
      priority: 'high',
      progress: 54,
      hoursLogged: 12.0,
      nextExam: 'Jan 05, 2027',
      daysToExam: 8,
      labsDone: 3,
      labsTotal: 4,
      revisionDue: true,
      topics: [
        { text: 'B+ Tree splits & buffer pool pinning', done: false },
        { text: 'WAL write-ahead logging recovery', done: true },
        { text: 'MVCC snapshot isolation levels', done: false },
        { text: 'Query optimizer cost model', done: true }
      ]
    },
    {
      id: 'ML-310',
      title: 'Machine Learning Foundations',
      instructor: 'Prof. K. El Idrissi',
      type: 'Practical Lab',
      status: 'ai-recommended',
      priority: 'normal',
      progress: 64,
      hoursLogged: 15.2,
      nextExam: 'Jan 21, 2027',
      daysToExam: 24,
      labsDone: 4,
      labsTotal: 6,
      revisionDue: true,
      topics: [
        { text: 'Bias-variance tradeoff & regularization', done: true },
        { text: 'SVM kernel trick derivation', done: true },
        { text: 'Gradient boosting lab notebook', done: false }
      ]
    },
    {
      id: 'MATH-214',
      title: 'Linear Algebra & Matrices',
      instructor: 'Prof. N. Haddad',
      type: 'Revision Complete',
      status: 'completed',
      priority: 'normal',
      progress: 100,
      hoursLogged: 22.0,
      nextExam: 'Jan 09, 2027',
      daysToExam: 12,
      labsDone: 5,
      labsTotal: 5,
      revisionDue: false,
      topics: [
        { text: 'Eigenvalues & spectral theorem', done: true },
        { text: 'Singular value decomposition (SVD)', done: true },
        { text: 'Orthogonal projections & least squares', done: true }
      ]
    },
    {
      id: 'NET-220',
      title: 'Computer Networks',
      instructor: 'Prof. R. Chraibi',
      type: 'Lecture + Quiz',
      status: 'active',
      priority: 'normal',
      progress: 61,
      hoursLogged: 10.5,
      nextExam: 'Jan 19, 2027',
      daysToExam: 22,
      labsDone: 3,
      labsTotal: 4,
      revisionDue: true,
      topics: [
        { text: 'TCP flow & congestion control', done: false },
        { text: 'BGP routing policies', done: true },
        { text: 'TLS 1.3 handshake walkthrough', done: true }
      ]
    },
    {
      id: 'OS-205',
      title: 'Operating Systems',
      instructor: 'Prof. Y. Tazi',
      type: 'Lab Series',
      status: 'completed',
      priority: 'normal',
      progress: 94,
      hoursLogged: 18.0,
      nextExam: 'Jan 25, 2027',
      daysToExam: 28,
      labsDone: 6,
      labsTotal: 6,
      revisionDue: false,
      topics: [
        { text: 'Virtual memory & page replacement', done: true },
        { text: 'Mutex, semaphores & deadlock', done: true },
        { text: 'Linux CFS scheduler overview', done: true }
      ]
    }
  ],

  // French Learning Module
  frenchVocab: [
    {
      word: 'Approfondir',
      phonetic: '/a.pʁɔ.fɔ̃.diʁ/',
      type: 'Verb · B2',
      meaning: 'To deepen, examine thoroughly',
      example: 'Il faut approfondir cette analyse avant de conclure.',
      translation: 'We need to deepen this analysis before concluding.',
      mastered: false
    },
    {
      word: 'Incontournable',
      phonetic: '/ɛ̃.kɔ̃.tuʁ.nabl/',
      type: 'Adj · B2',
      meaning: 'Essential, unmissable',
      example: 'La pratique régulière est un outil incontournable.',
      translation: 'Regular practice is an essential tool.',
      mastered: true
    },
    {
      word: 'En revanche',
      phonetic: '/ɑ̃ ʁə.vɑ̃ʃ/',
      type: 'Connector · B2',
      meaning: 'On the other hand, by contrast',
      example: 'Ce cours est dense ; en revanche, il est passionnant.',
      translation: 'This course is dense; on the other hand, it is fascinating.',
      mastered: false
    },
    {
      word: 'Maîtriser',
      phonetic: '/mɛ.tʁi.ze/',
      type: 'Verb · B1/B2',
      meaning: 'To master, have command of',
      example: 'Elle souhaite maîtriser le subjonctif avant février.',
      translation: 'She wants to master the subjunctive before February.',
      mastered: true
    },
    {
      word: 'Échéance',
      phonetic: '/e.ʃe.ɑ̃s/',
      type: 'Noun (f) · B2',
      meaning: 'Deadline, due date',
      example: 'Nous avons avancé l’échéance du projet de deux jours.',
      translation: 'We moved the project deadline up by two days.',
      mastered: false
    },
    {
      word: 'Mettre en œuvre',
      phonetic: '/mɛtʁ ɑ̃.n‿œvʁ/',
      type: 'Phrase · C1',
      meaning: 'To implement, put into action',
      example: 'Il est temps de mettre en œuvre une routine claire.',
      translation: 'It is time to put a clear routine into action.',
      mastered: false
    }
  ],

  frenchGrammar: [
    {
      prompt: 'Bien qu’il _____ beaucoup de travail, il prend le temps de réviser.',
      topic: 'Subjonctif présent',
      options: ['a', 'ait', 'avait', 'aura'],
      answer: 1,
      explanation: 'The conjunction "bien que" always triggers the subjunctive → "ait" (avoir).'
    },
    {
      prompt: 'Les notes que j’ai _____ hier sont très utiles pour l’examen.',
      topic: 'Accord du participe passé',
      options: ['écrit', 'écrite', 'écrites', 'écrits'],
      answer: 2,
      explanation: 'With "avoir", the past participle agrees with a preceding direct object ("les notes", fem. plural) → "écrites".'
    },
    {
      prompt: 'Tu penses à ton projet ? — Oui, j’_____ pense tous les jours.',
      topic: 'Pronoms Y / EN',
      options: ['en', 'y', 'le', 'lui'],
      answer: 1,
      explanation: '"Penser à" + non-person object is replaced by the pronoun "y".'
    },
    {
      prompt: 'Quand nous sommes arrivés, le professeur _____ déjà la leçon.',
      topic: 'Plus-que-parfait',
      options: ['commence', 'a commencé', 'avait commencé', 'commencera'],
      answer: 2,
      explanation: 'An action completed prior to another past action uses the plus-que-parfait → "avait commencé".'
    }
  ],

  frenchActivities: [
    {
      id: 'FR-RD1',
      title: 'Reading: L’attention à l’ère du numérique',
      level: 'B2 · 12 min',
      kind: 'Reading',
      status: 'in-progress',
      excerpt: 'Dans un monde saturé de notifications, la capacité à maintenir une concentration profonde devient un avantage rare. Structurer sa journée en blocs dédiés permet de réduire la fatigue mentale et d’ancrer durablement ses apprentissages.',
      question: 'According to the text, what helps reduce mental fatigue?',
      done: false
    },
    {
      id: 'FR-LS1',
      title: 'Listening: Podcast — Apprendre plus vite avec le rappel actif',
      level: 'B2 · 08 min',
      kind: 'Listening',
      status: 'ai-recommended',
      excerpt: 'Aujourd’hui nous parlons du rappel actif : plutôt que de relire passivement vos fiches, fermez votre cahier et expliquez le concept à voix haute en deux minutes.',
      question: 'Listen with speech playback and summarize active recall in one sentence.',
      done: false
    },
    {
      id: 'FR-WR1',
      title: 'Writing: Short journal — Mon bilan de la semaine',
      level: 'B1/B2 · 10 min',
      kind: 'Writing',
      status: 'completed',
      excerpt: 'Cette semaine, j’ai terminé mon module d’algèbre linéaire et maintenu ma série quotidienne de français pendant quatorze jours consécutifs.',
      question: 'Draft 3 sentences summarizing tomorrow’s main goal.',
      done: true
    }
  ],

  // AI Daily Planner Schedule
  plannerBlocks: [
    {
      id: 'BLK-1',
      start: '08:30',
      end: '10:00',
      duration: '90m',
      title: 'Deep Work: Distributed Systems Raft Lab Report',
      detail: 'Peak morning focus — finish benchmark charts and failure recovery section.',
      category: 'Study',
      priority: 'high',
      tone: 'orange',
      status: 'completed',
      aiNote: 'Matched to peak morning analytical window'
    },
    {
      id: 'BLK-2',
      start: '10:00',
      end: '10:20',
      duration: '20m',
      title: 'Recovery Break & Hydration',
      detail: 'Step away from screens, light stretch, prepare coffee.',
      category: 'Break',
      priority: 'normal',
      tone: 'slate',
      status: 'completed',
      aiNote: 'Prevents cognitive drift after 90m block'
    },
    {
      id: 'BLK-3',
      start: '10:20',
      end: '11:45',
      duration: '85m',
      title: 'Linear Algebra Eigenvalue Practice Set',
      detail: 'Problems 1–14: diagonalization & orthogonal projections.',
      category: 'Study',
      priority: 'normal',
      tone: 'green',
      status: 'completed',
      aiNote: 'High completion probability before lunch'
    },
    {
      id: 'BLK-4',
      start: '14:15',
      end: '15:30',
      duration: '75m',
      title: 'Project Build: FocusGrid Analytics Exporter',
      detail: 'Implement CSV download helper and summary row totals.',
      category: 'Projects',
      priority: 'normal',
      tone: 'blue',
      status: 'in-progress',
      isCurrent: true,
      aiNote: 'Midday builder slot for steady implementation work'
    },
    {
      id: 'BLK-5',
      start: '15:30',
      end: '15:45',
      duration: '15m',
      title: 'Micro-Break & Eye Reset',
      detail: '20-20-20 visual recovery + short walk.',
      category: 'Break',
      priority: 'normal',
      tone: 'slate',
      status: 'active',
      aiNote: 'Buffer before high-priority overdue catch-up'
    },
    {
      id: 'BLK-6',
      start: '15:45',
      end: '16:45',
      duration: '60m',
      title: 'Urgent Catch-Up: SQL B-Tree Internals Cheat Sheet',
      detail: 'Resolve overdue DB-301 revision ahead of Jan 05 exam.',
      category: 'Overdue',
      priority: 'high',
      tone: 'coral',
      status: 'overdue',
      aiNote: 'AI escalated: exam in 8 days & task overdue'
    },
    {
      id: 'BLK-7',
      start: '17:00',
      end: '17:35',
      duration: '35m',
      title: 'French Listening Shadowing & Vocab Review',
      detail: 'Protect 14-day streak with B2 audio + 4 unmastered flashcards.',
      category: 'French',
      priority: 'normal',
      tone: 'amber',
      status: 'ai-recommended',
      aiNote: 'Spaced repetition window closes tonight'
    },
    {
      id: 'BLK-8',
      start: '19:45',
      end: '20:20',
      duration: '35m',
      title: 'Evening Active Recall: TCP Congestion Control',
      detail: 'Light concept synthesis — AIMD vs CUBIC + 2 quick problems.',
      category: 'Study',
      priority: 'normal',
      tone: 'cyan',
      status: 'ai-recommended',
      aiNote: 'Consolidates memory before sleep'
    }
  ],

  // AI Assistant Conversation
  chatMessages: [
    {
      id: 'MSG-1',
      role: 'assistant',
      time: '14:02',
      text: 'Good afternoon. I audited your workspace for Monday, Dec 28. You have 2 completed priority items, 1 overdue database revision (DB-301), and a 14-day French streak ready to protect.',
      items: [
        { label: 'Overdue: SQL B-Tree cheat sheet', meta: 'DB-301 · Exam Jan 05', tone: 'coral' },
        { label: 'Active Focus: Raft lab report', meta: '68% done', tone: 'orange' },
        { label: 'French Streak: 14 consecutive days', meta: '4 cards pending', tone: 'amber' }
      ],
      actions: [
        { label: 'Open AI Planner', nav: 'planner' },
        { label: 'View Study', nav: 'study' },
        { label: 'French Deck', nav: 'french' }
      ]
    }
  ],

  // Analytics Seed Data
  analytics: {
    weekly: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      studyHours: [3.2, 4.1, 2.8, 4.6, 3.9, 2.4, 3.1],
      tasksDone: [5, 7, 4, 8, 6, 3, 5],
      focusScore: [82, 88, 76, 92, 86, 79, 84],
      avgHours: '3.4h',
      totalTasks: 38,
      completionRate: '86%'
    },
    monthly: {
      labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
      studyHours: [19.4, 23.1, 21.8, 24.1],
      tasksDone: [28, 34, 31, 38],
      focusScore: [78, 84, 83, 89],
      avgHours: '22.1h/wk',
      totalTasks: 131,
      completionRate: '84%'
    },
    allocation: [
      { label: 'Academic Study', value: 46, color: '#4f9cf9' },
      { label: 'Projects', value: 28, color: '#f59238' },
      { label: 'French Learning', value: 16, color: '#34d399' },
      { label: 'Planning & Review', value: 10, color: '#22d3ee' }
    ]
  }
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return deepClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...deepClone(DEFAULT_STATE), ...parsed };
  } catch (e) {
    return deepClone(DEFAULT_STATE);
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignore storage quota errors in sandboxed frames
  }
}

function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return deepClone(DEFAULT_STATE);
}

function formatDuration(sec) {
  if (sec <= 0) return '00:00:00';
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = n => String(n).padStart(2, '0');
  if (d > 0) return `${d}d ${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusMeta(status) {
  const map = {
    'active': { label: 'Active', stamp: 'ACTIVE', badgeClass: 'badge-active', stampClass: 'is-active', icon: 'bolt', iconColor: 'meta-icon-blue', progressColor: 'is-blue' },
    'in-progress': { label: 'In Progress', stamp: 'IN PROGRESS', badgeClass: 'badge-in-progress', stampClass: 'is-in-progress', icon: 'wrench', iconColor: 'meta-icon-orange', progressColor: 'is-orange' },
    'completed': { label: 'Completed', stamp: 'COMPLETED', badgeClass: 'badge-completed', stampClass: 'is-completed', icon: 'checkCircle', iconColor: 'meta-icon-green', progressColor: 'is-green' },
    'overdue': { label: 'Overdue', stamp: 'OVERDUE', badgeClass: 'badge-overdue', stampClass: 'is-overdue', icon: 'alert', iconColor: 'meta-icon-coral', progressColor: 'is-coral' },
    'ai-recommended': { label: 'AI Recommended', stamp: 'AI PICK', badgeClass: 'badge-ai', stampClass: 'is-ai', icon: 'sparkles', iconColor: 'meta-icon-cyan', progressColor: 'is-cyan' }
  };
  return map[status] || map['active'];
}

function priorityMeta(priority) {
  if (priority === 'high') {
    return { label: 'High Priority', shortLabel: 'High', badgeClass: 'badge-high' };
  }
  return { label: 'Normal Priority', shortLabel: 'Normal', badgeClass: 'badge-normal' };
}
