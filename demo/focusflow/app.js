/* ==========================================================================
   FocusFlow — Application Logic, Drag-and-Drop, Pomodoro & Canvas Analytics
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'focusflow_state_v1';
  const THEME_KEY = 'focusflow_theme';
  const RING_RADIUS = 102;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------
  function uid() {
    return 't_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function dateKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getLast7Days() {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      days.push({
        key: dateKey(d),
        shortDay: d.toLocaleDateString(undefined, { weekday: 'short' }),
        fullDate: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
        isToday: i === 0,
      });
    }
    return days;
  }

  function formatTime(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatMinutesCompact(mins) {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }

  // ------------------------------------------------------------------------
  // Seed & State Management
  // ------------------------------------------------------------------------
  function buildInitialSeedState() {
    const days = getLast7Days();
    const sampleMinutes = [50, 75, 45, 100, 65, 90, 25];
    const sampleTasks = [2, 3, 2, 4, 3, 4, 1];
    const stats = {};

    days.forEach((d, idx) => {
      stats[d.key] = {
        focusMinutes: sampleMinutes[idx],
        sessions: Math.max(1, Math.round(sampleMinutes[idx] / 25)),
        tasksCompleted: sampleTasks[idx],
      };
    });

    const firstTaskId = uid();
    return {
      tasks: [
        {
          id: firstTaskId,
          text: 'Finalize Q4 product roadmap & sprint goals',
          completed: false,
          priority: 'high',
          pomodorosDone: 1,
          pomodorosEst: 3,
          createdAt: Date.now() - 3600000,
        },
        {
          id: uid(),
          text: 'Review design system pull requests',
          completed: false,
          priority: 'medium',
          pomodorosDone: 0,
          pomodorosEst: 2,
          createdAt: Date.now() - 2400000,
        },
        {
          id: uid(),
          text: 'Draft weekly engineering update',
          completed: false,
          priority: 'low',
          pomodorosDone: 0,
          pomodorosEst: 1,
          createdAt: Date.now() - 1200000,
        },
        {
          id: uid(),
          text: 'Triage morning inbox & customer feedback',
          completed: true,
          priority: 'medium',
          pomodorosDone: 1,
          pomodorosEst: 1,
          createdAt: Date.now() - 5400000,
        },
      ],
      activeTaskId: firstTaskId,
      filter: 'all',
      chartMetric: 'minutes',
      settings: {
        focusMins: 25,
        shortMins: 5,
        longMins: 15,
        autoStart: false,
        soundEnabled: true,
      },
      timer: {
        mode: 'focus',
        remainingSeconds: 25 * 60,
        cycleStep: 0,
      },
      stats,
    };
  }

  function buildEmptyState() {
    return {
      tasks: [],
      activeTaskId: null,
      filter: 'all',
      chartMetric: 'minutes',
      settings: {
        focusMins: 25,
        shortMins: 5,
        longMins: 15,
        autoStart: false,
        soundEnabled: true,
      },
      timer: {
        mode: 'focus',
        remainingSeconds: 25 * 60,
        cycleStep: 0,
      },
      stats: {},
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = buildInitialSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      const defaults = buildEmptyState();
      return {
        ...defaults,
        ...parsed,
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        timer: { ...defaults.timer, ...(parsed.timer || {}) },
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        stats: parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {},
      };
    } catch (e) {
      return buildInitialSeedState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota errors in restricted modes
    }
  }

  function ensureTodayStats() {
    const key = dateKey(new Date());
    if (!state.stats[key]) {
      state.stats[key] = { focusMinutes: 0, sessions: 0, tasksCompleted: 0 };
    }
    return state.stats[key];
  }

  // ------------------------------------------------------------------------
  // DOM References
  // ------------------------------------------------------------------------
  const el = {
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundOnIcon: document.getElementById('soundOnIcon'),
    soundOffIcon: document.getElementById('soundOffIcon'),
    headerStatusPill: document.getElementById('headerStatusPill'),
    headerStatusText: document.getElementById('headerStatusText'),
    headerStreakValue: document.getElementById('headerStreakValue'),

    timerCard: document.getElementById('timerCard'),
    modeTabs: document.querySelectorAll('.mode-tab'),
    ringProgress: document.getElementById('ringProgress'),
    timerPhaseLabel: document.getElementById('timerPhaseLabel'),
    timerDisplay: document.getElementById('timerDisplay'),
    timerMeta: document.getElementById('timerMeta'),
    cycleDots: document.querySelectorAll('.cycle-dot'),
    activeTaskName: document.getElementById('activeTaskName'),
    clearActiveTaskBtn: document.getElementById('clearActiveTaskBtn'),
    startPauseBtn: document.getElementById('startPauseBtn'),
    startPauseLabel: document.getElementById('startPauseLabel'),
    playIcon: document.getElementById('playIcon'),
    pauseIcon: document.getElementById('pauseIcon'),
    resetTimerBtn: document.getElementById('resetTimerBtn'),
    skipTimerBtn: document.getElementById('skipTimerBtn'),

    metricBtns: document.querySelectorAll('.metric-btn'),
    statsSubtitle: document.getElementById('statsSubtitle'),
    kpiToday: document.getElementById('kpiToday'),
    kpiWeekly: document.getElementById('kpiWeekly'),
    kpiTasks: document.getElementById('kpiTasks'),
    chartContainer: document.getElementById('chartContainer'),
    weeklyChart: document.getElementById('weeklyChart'),
    chartTooltip: document.getElementById('chartTooltip'),
    tooltipDate: document.getElementById('tooltipDate'),
    tooltipPrimary: document.getElementById('tooltipPrimary'),
    tooltipSecondary: document.getElementById('tooltipSecondary'),

    addTaskForm: document.getElementById('addTaskForm'),
    newTaskInput: document.getElementById('newTaskInput'),
    newTaskPriority: document.getElementById('newTaskPriority'),
    newTaskEst: document.getElementById('newTaskEst'),
    filterPills: document.querySelectorAll('.filter-pill'),
    countAll: document.getElementById('countAll'),
    countActive: document.getElementById('countActive'),
    countCompleted: document.getElementById('countCompleted'),
    clearCompletedBtn: document.getElementById('clearCompletedBtn'),
    tasksProgressText: document.getElementById('tasksProgressText'),
    tasksProgressFill: document.getElementById('tasksProgressFill'),
    taskList: document.getElementById('taskList'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyDesc: document.getElementById('emptyDesc'),

    settingsOpenBtn: document.getElementById('settingsOpenBtn'),
    settingsModal: document.getElementById('settingsModal'),
    settingsCloseBtn: document.getElementById('settingsCloseBtn'),
    settingsCancelBtn: document.getElementById('settingsCancelBtn'),
    settingsForm: document.getElementById('settingsForm'),
    settingFocusMins: document.getElementById('settingFocusMins'),
    settingShortMins: document.getElementById('settingShortMins'),
    settingLongMins: document.getElementById('settingLongMins'),
    settingAutoStart: document.getElementById('settingAutoStart'),
    resetDataBtn: document.getElementById('resetDataBtn'),

    toastContainer: document.getElementById('toastContainer'),
  };

  // ------------------------------------------------------------------------
  // Toast Notifications
  // ------------------------------------------------------------------------
  function showToast(message, variant = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${variant}`;
    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    const text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(dot);
    toast.appendChild(text);
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  // ------------------------------------------------------------------------
  // Web Audio Gentle Chime
  // ------------------------------------------------------------------------
  let audioCtx = null;

  function playChime() {
    if (!state.settings.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 gentle triad
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.11 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.75);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.8);
      });
    } catch (e) {
      // Audio playback blocked or unavailable
    }
  }

  // ------------------------------------------------------------------------
  // Theme Management
  // ------------------------------------------------------------------------
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    // Redraw canvas chart with updated theme palette
    requestAnimationFrame(() => drawChart(1));
  }

  el.themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  function renderSoundIcon() {
    const on = state.settings.soundEnabled;
    el.soundOnIcon.classList.toggle('hidden', !on);
    el.soundOffIcon.classList.toggle('hidden', on);
    el.soundToggleBtn.title = on ? 'Mute timer chime' : 'Enable timer chime';
  }

  el.soundToggleBtn.addEventListener('click', () => {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    saveState();
    renderSoundIcon();
    if (state.settings.soundEnabled) {
      playChime();
      showToast('Timer chime enabled');
    } else {
      showToast('Timer chime muted');
    }
  });

  // ------------------------------------------------------------------------
  // Pomodoro Timer Engine
  // ------------------------------------------------------------------------
  let timerInterval = null;
  let isRunning = false;
  let targetEndTimestamp = null;

  function getModeDurationSeconds(mode) {
    if (mode === 'short') return state.settings.shortMins * 60;
    if (mode === 'long') return state.settings.longMins * 60;
    return state.settings.focusMins * 60;
  }

  function getModeMeta(mode) {
    if (mode === 'short') return { label: 'Short Break', startText: 'Start Break' };
    if (mode === 'long') return { label: 'Long Break', startText: 'Start Break' };
    return { label: 'Deep Focus', startText: 'Start Focus' };
  }

  function renderTimer() {
    const { mode, remainingSeconds, cycleStep } = state.timer;
    const total = Math.max(1, getModeDurationSeconds(mode));
    const clamped = Math.min(total, Math.max(0, remainingSeconds));
    const progress = clamped / total;
    const offset = RING_CIRCUMFERENCE * (1 - progress);

    el.timerCard.setAttribute('data-mode', mode);
    el.ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    el.ringProgress.style.strokeDashoffset = `${offset}`;

    const formatted = formatTime(clamped);
    el.timerDisplay.textContent = formatted;
    const meta = getModeMeta(mode);
    el.timerPhaseLabel.textContent = meta.label;
    el.timerMeta.textContent =
      mode === 'focus'
        ? `Session ${(cycleStep % 4) + 1} of 4`
        : mode === 'short'
        ? 'Recharge for a few minutes'
        : 'Cycle complete — take a longer rest';

    el.modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    el.cycleDots.forEach((dot, idx) => {
      const done = idx < (cycleStep % 4);
      const current = mode === 'focus' && idx === (cycleStep % 4);
      dot.classList.toggle('done', done);
      dot.classList.toggle('current', current);
    });

    // Controls & Header Status
    el.playIcon.classList.toggle('hidden', isRunning);
    el.pauseIcon.classList.toggle('hidden', !isRunning);
    el.startPauseLabel.textContent = isRunning ? 'Pause' : meta.startText;

    el.headerStatusPill.classList.toggle('running', isRunning);
    if (isRunning) {
      el.headerStatusText.textContent = `${meta.label} • ${formatted}`;
      document.title = `${formatted} • FocusFlow`;
    } else {
      el.headerStatusText.textContent =
        clamped < total ? `Paused • ${formatted}` : 'Ready to focus';
      document.title = 'FocusFlow — Deep Work & Task Workspace';
    }

    // Active Task Banner
    const activeTask = state.tasks.find((t) => t.id === state.activeTaskId);
    if (activeTask) {
      el.activeTaskName.textContent = activeTask.text;
      el.activeTaskName.classList.remove('empty');
      el.clearActiveTaskBtn.classList.remove('hidden');
    } else {
      el.activeTaskName.textContent = 'Select a task to link';
      el.activeTaskName.classList.add('empty');
      el.clearActiveTaskBtn.classList.add('hidden');
    }
  }

  function stopInterval() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    isRunning = false;
    targetEndTimestamp = null;
  }

  function startTimer() {
    if (isRunning) return;
    if (state.timer.remainingSeconds <= 0) {
      state.timer.remainingSeconds = getModeDurationSeconds(state.timer.mode);
    }
    isRunning = true;
    targetEndTimestamp = Date.now() + state.timer.remainingSeconds * 1000;
    renderTimer();

    timerInterval = setInterval(() => {
      const secsLeft = Math.ceil((targetEndTimestamp - Date.now()) / 1000);
      if (secsLeft <= 0) {
        state.timer.remainingSeconds = 0;
        handlePhaseComplete(false);
      } else if (secsLeft !== state.timer.remainingSeconds) {
        state.timer.remainingSeconds = secsLeft;
        saveState();
        renderTimer();
      }
    }, 250);
  }

  function pauseTimer() {
    if (!isRunning) return;
    if (targetEndTimestamp) {
      state.timer.remainingSeconds = Math.max(
        0,
        Math.ceil((targetEndTimestamp - Date.now()) / 1000)
      );
    }
    stopInterval();
    saveState();
    renderTimer();
  }

  function resetTimer() {
    stopInterval();
    state.timer.remainingSeconds = getModeDurationSeconds(state.timer.mode);
    saveState();
    renderTimer();
  }

  function switchMode(newMode, shouldSave = true) {
    stopInterval();
    state.timer.mode = newMode;
    state.timer.remainingSeconds = getModeDurationSeconds(newMode);
    if (shouldSave) saveState();
    renderTimer();
  }

  function handlePhaseComplete(wasSkipped) {
    stopInterval();
    const finishedMode = state.timer.mode;

    if (!wasSkipped) {
      playChime();
    }

    if (finishedMode === 'focus' && !wasSkipped) {
      const today = ensureTodayStats();
      today.focusMinutes += state.settings.focusMins;
      today.sessions += 1;

      if (state.activeTaskId) {
        const task = state.tasks.find((t) => t.id === state.activeTaskId);
        if (task) {
          task.pomodorosDone = (task.pomodorosDone || 0) + 1;
        }
      }

      state.timer.cycleStep = (state.timer.cycleStep + 1) % 4;
      const nextMode = state.timer.cycleStep === 0 ? 'long' : 'short';
      showToast(
        `Focus session complete! +${state.settings.focusMins}m logged`,
        'success'
      );
      switchMode(nextMode, false);
      saveState();
      renderTasks();
      updateStatsUI(true);
    } else if (finishedMode === 'focus' && wasSkipped) {
      state.timer.cycleStep = (state.timer.cycleStep + 1) % 4;
      const nextMode = state.timer.cycleStep === 0 ? 'long' : 'short';
      switchMode(nextMode);
    } else {
      if (!wasSkipped) {
        showToast('Break complete — ready for deep work', 'info');
      }
      switchMode('focus');
    }

    if (!wasSkipped && state.settings.autoStart) {
      startTimer();
    }
  }

  el.startPauseBtn.addEventListener('click', () => {
    if (isRunning) pauseTimer();
    else startTimer();
  });

  el.resetTimerBtn.addEventListener('click', () => {
    resetTimer();
    showToast('Timer reset');
  });

  el.skipTimerBtn.addEventListener('click', () => {
    handlePhaseComplete(true);
  });

  el.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetMode = tab.dataset.mode;
      if (targetMode !== state.timer.mode) {
        switchMode(targetMode);
      }
    });
  });

  el.clearActiveTaskBtn.addEventListener('click', () => {
    state.activeTaskId = null;
    saveState();
    renderTimer();
    renderTasks();
  });

  // ------------------------------------------------------------------------
  // To-Do List & Drag-and-Drop Reordering
  // ------------------------------------------------------------------------
  let draggedTaskId = null;

  function clearDropIndicators() {
    el.taskList.querySelectorAll('.task-item').forEach((item) => {
      item.classList.remove('drop-above', 'drop-below');
    });
  }

  function reorderTasks(sourceId, targetId, placeAfter) {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const fromIndex = state.tasks.findIndex((t) => t.id === sourceId);
    if (fromIndex === -1) return;

    const [moved] = state.tasks.splice(fromIndex, 1);
    let toIndex = state.tasks.findIndex((t) => t.id === targetId);
    if (toIndex === -1) {
      state.tasks.push(moved);
    } else {
      if (placeAfter) toIndex += 1;
      state.tasks.splice(toIndex, 0, moved);
    }
    saveState();
    renderTasks();
  }

  function startInlineEdit(task, titleEl) {
    const itemEl = titleEl.closest('.task-item');
    if (itemEl) itemEl.setAttribute('draggable', 'false');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-edit-input';
    input.value = task.text;
    input.maxLength = 120;

    titleEl.replaceWith(input);
    input.focus();
    input.select();

    let committed = false;
    function commit() {
      if (committed) return;
      committed = true;
      const trimmed = input.value.trim();
      if (trimmed && trimmed !== task.text) {
        task.text = trimmed;
        saveState();
      }
      renderTimer();
      renderTasks();
    }

    input.addEventListener('blur', commit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commit();
      } else if (e.key === 'Escape') {
        committed = true;
        renderTasks();
      }
    });
  }

  function renderTasks() {
    const total = state.tasks.length;
    const completedCount = state.tasks.filter((t) => t.completed).length;
    const activeCount = total - completedCount;

    el.countAll.textContent = total;
    el.countActive.textContent = activeCount;
    el.countCompleted.textContent = completedCount;
    el.tasksProgressText.textContent = `${completedCount} / ${total} done`;
    const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
    el.tasksProgressFill.style.width = `${pct}%`;

    el.clearCompletedBtn.style.visibility = completedCount > 0 ? 'visible' : 'hidden';

    el.filterPills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.filter === state.filter);
    });

    const visibleTasks = state.tasks.filter((task) => {
      if (state.filter === 'active') return !task.completed;
      if (state.filter === 'completed') return task.completed;
      return true;
    });

    el.taskList.innerHTML = '';

    if (visibleTasks.length === 0) {
      el.emptyState.classList.remove('hidden');
      if (total === 0) {
        el.emptyTitle.textContent = 'Your queue is clear';
        el.emptyDesc.textContent = 'Add your first task above and link it to the Focus timer.';
      } else if (state.filter === 'active') {
        el.emptyTitle.textContent = 'All caught up!';
        el.emptyDesc.textContent = 'Every task in your queue has been completed.';
      } else {
        el.emptyTitle.textContent = 'No completed tasks yet';
        el.emptyDesc.textContent = 'Check off a task to track your progress here.';
      }
      return;
    }

    el.emptyState.classList.add('hidden');

    visibleTasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item';
      if (task.completed) li.classList.add('completed');
      if (state.activeTaskId === task.id) li.classList.add('focused-task');
      li.dataset.id = task.id;
      li.setAttribute('draggable', 'true');
      li.tabIndex = 0;

      // Drag handle
      const handle = document.createElement('span');
      handle.className = 'drag-handle';
      handle.title = 'Drag to reorder (or Alt + Arrow keys)';
      handle.setAttribute('aria-hidden', 'true');
      handle.innerHTML = `<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><circle cx="5.5" cy="3.5" r="1.3"/><circle cx="10.5" cy="3.5" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12.5" r="1.3"/><circle cx="10.5" cy="12.5" r="1.3"/></svg>`;

      // Checkbox button
      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'task-check-btn';
      checkBtn.setAttribute('aria-label', task.completed ? 'Mark task incomplete' : 'Mark task complete');
      checkBtn.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/></svg>`;
      checkBtn.addEventListener('click', () => {
        task.completed = !task.completed;
        const today = ensureTodayStats();
        if (task.completed) {
          today.tasksCompleted += 1;
          showToast('Task completed', 'success');
        } else {
          today.tasksCompleted = Math.max(0, today.tasksCompleted - 1);
        }
        saveState();
        renderTasks();
        updateStatsUI(true);
      });

      // Content
      const content = document.createElement('div');
      content.className = 'task-content';

      const title = document.createElement('span');
      title.className = 'task-title';
      title.textContent = task.text;
      title.title = 'Double-click to edit';
      title.addEventListener('dblclick', () => startInlineEdit(task, title));

      const badges = document.createElement('div');
      badges.className = 'task-badges';

      const priorityBadge = document.createElement('span');
      priorityBadge.className = `priority-badge priority-${task.priority || 'medium'}`;
      priorityBadge.textContent = task.priority || 'medium';

      const pomoBadge = document.createElement('span');
      pomoBadge.className = 'pomo-badge';
      pomoBadge.textContent = `${task.pomodorosDone || 0}/${task.pomodorosEst || 1} sessions`;

      badges.appendChild(priorityBadge);
      badges.appendChild(pomoBadge);
      content.appendChild(title);
      content.appendChild(badges);

      // Actions
      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const isFocused = state.activeTaskId === task.id;
      const focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.className = `task-action-btn${isFocused ? ' is-active' : ''}`;
      focusBtn.textContent = isFocused ? 'Focusing' : 'Focus';
      focusBtn.title = isFocused ? 'Currently linked to timer' : 'Link this task to timer';
      focusBtn.addEventListener('click', () => {
        state.activeTaskId = isFocused ? null : task.id;
        saveState();
        renderTimer();
        renderTasks();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'task-action-btn task-delete-btn';
      deleteBtn.setAttribute('aria-label', 'Delete task');
      deleteBtn.title = 'Delete task';
      deleteBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
      deleteBtn.addEventListener('click', () => {
        state.tasks = state.tasks.filter((t) => t.id !== task.id);
        if (state.activeTaskId === task.id) state.activeTaskId = null;
        saveState();
        renderTimer();
        renderTasks();
      });

      actions.appendChild(focusBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(handle);
      li.appendChild(checkBtn);
      li.appendChild(content);
      li.appendChild(actions);

      // Drag-and-Drop Events
      li.addEventListener('dragstart', (e) => {
        draggedTaskId = task.id;
        li.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', task.id);
        }
      });

      li.addEventListener('dragend', () => {
        draggedTaskId = null;
        li.classList.remove('dragging');
        clearDropIndicators();
      });

      li.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (!draggedTaskId || draggedTaskId === task.id) return;
        const rect = li.getBoundingClientRect();
        const after = e.clientY > rect.top + rect.height / 2;
        clearDropIndicators();
        li.classList.add(after ? 'drop-below' : 'drop-above');
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      });

      li.addEventListener('dragleave', (e) => {
        if (!li.contains(e.relatedTarget)) {
          li.classList.remove('drop-above', 'drop-below');
        }
      });

      li.addEventListener('drop', (e) => {
        e.preventDefault();
        const sourceId = draggedTaskId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
        const rect = li.getBoundingClientRect();
        const after = e.clientY > rect.top + rect.height / 2;
        clearDropIndicators();
        reorderTasks(sourceId, task.id, after);
      });

      // Keyboard Alt+Arrow reordering
      li.addEventListener('keydown', (e) => {
        if (!e.altKey) return;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const idx = state.tasks.findIndex((t) => t.id === task.id);
          const swapIdx = e.key === 'ArrowUp' ? idx - 1 : idx + 1;
          if (swapIdx >= 0 && swapIdx < state.tasks.length) {
            const tmp = state.tasks[idx];
            state.tasks[idx] = state.tasks[swapIdx];
            state.tasks[swapIdx] = tmp;
            saveState();
            renderTasks();
            const movedEl = el.taskList.querySelector(`[data-id="${task.id}"]`);
            if (movedEl) movedEl.focus();
          }
        }
      });

      el.taskList.appendChild(li);
    });
  }

  el.addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = el.newTaskInput.value.trim();
    if (!text) return;

    const newTask = {
      id: uid(),
      text,
      completed: false,
      priority: el.newTaskPriority.value,
      pomodorosDone: 0,
      pomodorosEst: parseInt(el.newTaskEst.value, 10) || 2,
      createdAt: Date.now(),
    };

    state.tasks.unshift(newTask);
    if (!state.activeTaskId) {
      state.activeTaskId = newTask.id;
    }
    el.newTaskInput.value = '';
    saveState();
    renderTimer();
    renderTasks();
    showToast('Task added to queue');
  });

  el.filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.filter = pill.dataset.filter;
      saveState();
      renderTasks();
    });
  });

  el.clearCompletedBtn.addEventListener('click', () => {
    const before = state.tasks.length;
    state.tasks = state.tasks.filter((t) => !t.completed);
    if (state.activeTaskId && !state.tasks.some((t) => t.id === state.activeTaskId)) {
      state.activeTaskId = null;
    }
    const removed = before - state.tasks.length;
    if (removed > 0) {
      saveState();
      renderTimer();
      renderTasks();
      showToast(`Cleared ${removed} completed ${removed === 1 ? 'task' : 'tasks'}`);
    }
  });

  // ------------------------------------------------------------------------
  // Weekly Stats & HiDPI Canvas Bar Chart
  // ------------------------------------------------------------------------
  let chartBarRects = [];
  let hoveredBarIndex = -1;
  let chartAnimProgress = 0;
  let chartAnimFrame = null;

  function computeStreak() {
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const entry = state.stats[dateKey(d)];
      const active = entry && (entry.focusMinutes > 0 || entry.tasksCompleted > 0);
      if (active) {
        streak += 1;
      } else if (i === 0) {
        // Allow today to be 0 without breaking yesterday's active streak
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  function getWeeklyDataset() {
    const days = getLast7Days();
    return days.map((d) => {
      const entry = state.stats[d.key] || { focusMinutes: 0, sessions: 0, tasksCompleted: 0 };
      return {
        ...d,
        focusMinutes: entry.focusMinutes || 0,
        sessions: entry.sessions || 0,
        tasksCompleted: entry.tasksCompleted || 0,
      };
    });
  }

  function updateStatsUI(animateChart = false) {
    const data = getWeeklyDataset();
    const todayData = data[data.length - 1];
    const totalMins = data.reduce((sum, d) => sum + d.focusMinutes, 0);
    const totalTasks = data.reduce((sum, d) => sum + d.tasksCompleted, 0);
    const streak = computeStreak();

    el.kpiToday.textContent = formatMinutesCompact(todayData.focusMinutes);
    el.kpiWeekly.textContent = formatMinutesCompact(totalMins);
    el.kpiTasks.textContent = String(totalTasks);
    el.headerStreakValue.textContent = `${streak}d streak`;

    el.statsSubtitle.textContent =
      state.chartMetric === 'minutes'
        ? 'Last 7 days focus output (minutes)'
        : 'Last 7 days completed tasks';

    el.metricBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.metric === state.chartMetric);
    });

    if (animateChart) {
      animateChartBars();
    } else {
      drawChart(1);
    }
  }

  function drawRoundedBar(ctx, x, y, width, height, radius) {
    if (height <= 0) return;
    const r = Math.min(radius, width / 2, height);
    ctx.beginPath();
    ctx.moveTo(x, y + height);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height);
    ctx.closePath();
    ctx.fill();
  }

  function drawChart(animT) {
    const canvas = el.weeklyChart;
    const container = el.chartContainer;
    if (!canvas || !container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const styles = getComputedStyle(document.documentElement);
    const textMuted = styles.getPropertyValue('--text-muted').trim() || '#94a3b8';
    const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#f8fafc';
    const borderCol = styles.getPropertyValue('--border').trim() || 'rgba(148,163,184,0.18)';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    const data = getWeeklyDataset();
    const isMinutes = state.chartMetric === 'minutes';
    const values = data.map((d) => (isMinutes ? d.focusMinutes : d.tasksCompleted));
    const rawMax = Math.max(...values, isMinutes ? 60 : 4);
    const niceStep = isMinutes ? 30 : Math.max(1, Math.ceil(rawMax / 3));
    const maxVal = Math.ceil(rawMax / niceStep) * niceStep;

    const pad = { top: 14, right: 12, bottom: 28, left: 34 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Horizontal dashed gridlines & Y labels
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const gridSteps = 3;

    for (let i = 0; i <= gridSteps; i++) {
      const ratio = i / gridSteps;
      const y = pad.top + plotH * (1 - ratio);
      const val = Math.round(maxVal * ratio);

      ctx.save();
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1;
      if (i > 0) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = textMuted;
      ctx.fillText(isMinutes ? `${val}m` : `${val}`, pad.left - 8, y);
    }

    // Bars
    const slotW = plotW / data.length;
    const barW = Math.min(34, Math.max(16, slotW * 0.52));
    chartBarRects = [];

    data.forEach((d, idx) => {
      const val = values[idx];
      const barH = maxVal > 0 ? (val / maxVal) * plotH * animT : 0;
      const x = pad.left + idx * slotW + (slotW - barW) / 2;
      const y = pad.top + plotH - barH;
      const isHovered = idx === hoveredBarIndex;

      chartBarRects.push({
        x: pad.left + idx * slotW,
        y: pad.top,
        w: slotW,
        h: plotH,
        barCenterX: x + barW / 2,
        barTopY: y,
        data: d,
      });

      // Subtle hover backdrop column
      if (isHovered) {
        ctx.fillStyle = isDark ? 'rgba(99, 102, 241, 0.09)' : 'rgba(99, 102, 241, 0.07)';
        drawRoundedBar(ctx, x - 5, pad.top, barW + 10, plotH, 8);
      }

      if (barH > 0.5) {
        const grad = ctx.createLinearGradient(0, y, 0, pad.top + plotH);
        if (d.isToday) {
          grad.addColorStop(0, isHovered ? '#a855f7' : '#8b5cf6');
          grad.addColorStop(1, '#6366f1');
        } else if (isHovered) {
          grad.addColorStop(0, '#818cf8');
          grad.addColorStop(1, '#6366f1');
        } else {
          grad.addColorStop(0, isDark ? 'rgba(99, 102, 241, 0.72)' : 'rgba(99, 102, 241, 0.78)');
          grad.addColorStop(1, isDark ? 'rgba(99, 102, 241, 0.32)' : 'rgba(99, 102, 241, 0.42)');
        }
        ctx.fillStyle = grad;
        drawRoundedBar(ctx, x, y, barW, barH, 7);
      } else {
        // Minimal baseline pill for 0 value
        ctx.fillStyle = borderCol;
        drawRoundedBar(ctx, x, pad.top + plotH - 3, barW, 3, 2);
      }

      // Day label
      ctx.font = d.isToday ? '700 11px Inter, system-ui, sans-serif' : '500 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = d.isToday || isHovered ? textPrimary : textMuted;
      ctx.fillText(d.isToday ? 'Today' : d.shortDay, x + barW / 2, pad.top + plotH + 9);
    });
  }

  function animateChartBars() {
    if (chartAnimFrame) cancelAnimationFrame(chartAnimFrame);
    const start = performance.now();
    const duration = 520;
    chartAnimProgress = 0;

    function frame(now) {
      const elapsed = Math.min(1, (now - start) / duration);
      // Ease-out cubic
      chartAnimProgress = 1 - Math.pow(1 - elapsed, 3);
      drawChart(chartAnimProgress);
      if (elapsed < 1) {
        chartAnimFrame = requestAnimationFrame(frame);
      } else {
        chartAnimFrame = null;
      }
    }
    chartAnimFrame = requestAnimationFrame(frame);
  }

  el.weeklyChart.addEventListener('mousemove', (e) => {
    const rect = el.weeklyChart.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const hitIdx = chartBarRects.findIndex(
      (b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h
    );

    if (hitIdx !== hoveredBarIndex) {
      hoveredBarIndex = hitIdx;
      drawChart(1);
    }

    if (hitIdx !== -1) {
      const bar = chartBarRects[hitIdx];
      const d = bar.data;
      el.tooltipDate.textContent = d.isToday ? `Today (${d.fullDate})` : d.fullDate;
      el.tooltipPrimary.textContent =
        state.chartMetric === 'minutes'
          ? `${d.focusMinutes} min focused`
          : `${d.tasksCompleted} ${d.tasksCompleted === 1 ? 'task' : 'tasks'} completed`;
      el.tooltipSecondary.textContent = `${d.sessions} ${d.sessions === 1 ? 'session' : 'sessions'} • ${d.tasksCompleted} tasks`;

      const clampedX = Math.max(66, Math.min(rect.width - 66, bar.barCenterX));
      const tipY = Math.max(46, bar.barTopY);
      el.chartTooltip.style.left = `${clampedX}px`;
      el.chartTooltip.style.top = `${tipY}px`;
      el.chartTooltip.classList.remove('hidden');
    } else {
      el.chartTooltip.classList.add('hidden');
    }
  });

  el.weeklyChart.addEventListener('mouseleave', () => {
    hoveredBarIndex = -1;
    el.chartTooltip.classList.add('hidden');
    drawChart(1);
  });

  el.metricBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chartMetric = btn.dataset.metric;
      saveState();
      updateStatsUI(true);
    });
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => drawChart(1));
    ro.observe(el.chartContainer);
  } else {
    window.addEventListener('resize', () => drawChart(1));
  }

  // ------------------------------------------------------------------------
  // Settings Modal
  // ------------------------------------------------------------------------
  function openSettings() {
    el.settingFocusMins.value = state.settings.focusMins;
    el.settingShortMins.value = state.settings.shortMins;
    el.settingLongMins.value = state.settings.longMins;
    el.settingAutoStart.checked = !!state.settings.autoStart;
    el.settingsModal.classList.remove('hidden');
  }

  function closeSettings() {
    el.settingsModal.classList.add('hidden');
  }

  el.settingsOpenBtn.addEventListener('click', openSettings);
  el.settingsCloseBtn.addEventListener('click', closeSettings);
  el.settingsCancelBtn.addEventListener('click', closeSettings);

  el.settingsModal.addEventListener('click', (e) => {
    if (e.target === el.settingsModal) closeSettings();
  });

  el.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Math.min(90, Math.max(1, parseInt(el.settingFocusMins.value, 10) || 25));
    const s = Math.min(30, Math.max(1, parseInt(el.settingShortMins.value, 10) || 5));
    const l = Math.min(60, Math.max(1, parseInt(el.settingLongMins.value, 10) || 15));

    state.settings.focusMins = f;
    state.settings.shortMins = s;
    state.settings.longMins = l;
    state.settings.autoStart = el.settingAutoStart.checked;

    if (!isRunning) {
      state.timer.remainingSeconds = getModeDurationSeconds(state.timer.mode);
    }

    saveState();
    renderTimer();
    closeSettings();
    showToast('Settings saved', 'success');
  });

  el.resetDataBtn.addEventListener('click', () => {
    stopInterval();
    state = buildEmptyState();
    saveState();
    renderSoundIcon();
    renderTimer();
    renderTasks();
    updateStatsUI(true);
    closeSettings();
    showToast('All local workspace data cleared');
  });

  // ------------------------------------------------------------------------
  // Global Keyboard Shortcuts
  // ------------------------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);

    if (e.key === 'Escape' && !el.settingsModal.classList.contains('hidden')) {
      closeSettings();
      return;
    }

    if (isTyping || !el.settingsModal.classList.contains('hidden')) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (isRunning) pauseTimer();
      else startTimer();
    } else if (e.key.toLowerCase() === 'r') {
      resetTimer();
      showToast('Timer reset');
    }
  });

  // ------------------------------------------------------------------------
  // Initial Boot
  // ------------------------------------------------------------------------
  renderSoundIcon();
  renderTimer();
  renderTasks();
  updateStatsUI(true);
})();
