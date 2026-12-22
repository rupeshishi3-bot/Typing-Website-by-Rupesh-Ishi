/**
 * App Orchestrator — view routing, config bar, command palette, custom text,
 * theme switching, results screen, stats view, and settings view.
 */

let engine = null;
let currentWords = [];
let currentTestOptions = {};
let lastTestSummary = null;
let currentView = 'test';

const VIEW_IDS = {
  test: 'view-test',
  results: 'view-results',
  stats: 'view-stats',
  settings: 'view-settings'
};

/* ============================================================
   BOOT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  window.Settings.init();
  populateThemeSelect();

  engine = new window.TypingEngine({
    wordsWrapper: document.getElementById('wordsWrapper'),
    caret: document.getElementById('caret'),
    hiddenInput: document.getElementById('hiddenInput'),
    typingBox: document.getElementById('typingBox'),
    timerEl: document.getElementById('hudTimer'),
    liveWpmEl: document.getElementById('liveWpm'),
    liveAccEl: document.getElementById('liveAcc'),
    capsLockWarning: document.getElementById('capsLockWarning'),
    unfocusedOverlay: document.getElementById('unfocusedOverlay'),
    onComplete: handleTestComplete
  });

  initNavigation();
  initModeControls();
  initButtons();
  initThemeControls();
  initCommandPalette();
  initCustomModal();
  initStatsView();
  initSettingsView();
  initGlobalShortcuts();

  window.restartTest = restartTest;
  window.repeatTest = repeatTest;
  window.practiceErrors = practiceErrors;
  window.openCommandPalette = openCommandPalette;
  window.closeCommandPalette = closeCommandPalette;
  window.openCustomModal = openCustomModal;
  window.closeCustomModal = closeCustomModal;
  window.setTheme = setTheme;

  window.addEventListener('typing-settings-changed', syncFromSettings);

  updateConfigBarUI();
  syncSettingsControls();

  const initial = (window.location.hash || '').replace('#', '');
  if (initial === 'stats' || initial === 'settings') {
    showView(initial);
  } else {
    restartTest();
  }

  window.addEventListener('hashchange', handleHashChange);
});

/* ============================================================
   VIEW ROUTING
   ============================================================ */
function showView(view, options = {}) {
  if (!VIEW_IDS[view]) view = 'test';

  if (view !== 'test' && engine) {
    if (view === 'results' || view === 'stats' || view === 'settings') {
      engine.stopTimers();
      engine.blurInput();
    }
  }

  Object.keys(VIEW_IDS).forEach(name => {
    const el = document.getElementById(VIEW_IDS[name]);
    if (el) el.hidden = name !== view;
  });

  currentView = view;
  updateNav(view === 'results' ? 'test' : view);

  const targetHash = view === 'results' ? '#test' : `#${view}`;
  try {
    if (window.location.hash !== targetHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', targetHash);
    }
  } catch (e) { /* ignore */ }

  if (view === 'stats') renderStatsView();
  if (view === 'settings') renderSettingsView();

  if (view === 'test' && options.focus) {
    setTimeout(() => engine && engine.focusInput(), 20);
  }
}

function updateNav(activeView) {
  document.querySelectorAll('.nav-link[data-view]').forEach(link => {
    link.classList.toggle('active', link.dataset.view === activeView);
  });
}

function handleHashChange() {
  const hash = (window.location.hash || '').replace('#', '');
  if (hash === 'stats' || hash === 'settings') {
    if (currentView !== hash) showView(hash);
  } else if (hash === 'test' || hash === '') {
    if (currentView !== 'test' && currentView !== 'results') restartTest();
  }
}

function initNavigation() {
  document.querySelectorAll('#brandHome, [data-view]').forEach(el => {
    if (el.classList.contains('nav-link') || el.classList.contains('footer-link') || el.id === 'brandHome') {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const view = el.dataset.view || 'test';
        if (view === 'test') {
          restartTest();
        } else {
          showView(view);
        }
      });
    }
  });

  const commandBtn = document.getElementById('commandBtn');
  if (commandBtn) {
    commandBtn.addEventListener('click', () => openCommandPalette());
  }
}

/* ============================================================
   CONFIG BAR
   ============================================================ */
function initModeControls() {
  const modeButtons = document.querySelectorAll('.config-btn[data-mode]');
  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      if (mode === 'custom') {
        openCustomModal();
        return;
      }
      window.Settings.update({ mode });
      updateConfigBarUI();
      restartTest();
    });
  });

  const puncBtn = document.getElementById('btnPunctuation');
  if (puncBtn) {
    puncBtn.addEventListener('click', () => {
      const next = !window.Settings.get().punctuation;
      window.Settings.update({ punctuation: next });
      updateConfigBarUI();
      if (currentView === 'test') restartTest();
    });
  }

  const numBtn = document.getElementById('btnNumbers');
  if (numBtn) {
    numBtn.addEventListener('click', () => {
      const next = !window.Settings.get().numbers;
      window.Settings.update({ numbers: next });
      updateConfigBarUI();
      if (currentView === 'test') restartTest();
    });
  }
}

function updateConfigBarUI() {
  const settings = window.Settings.get();

  document.querySelectorAll('.config-btn[data-mode]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === settings.mode);
  });

  const puncBtn = document.getElementById('btnPunctuation');
  if (puncBtn) puncBtn.classList.toggle('active', !!settings.punctuation);
  const numBtn = document.getElementById('btnNumbers');
  if (numBtn) numBtn.classList.toggle('active', !!settings.numbers);

  const subGroup = document.getElementById('subOptionGroup');
  const divider = document.getElementById('subOptionDivider');
  if (!subGroup) return;
  subGroup.innerHTML = '';

  let options = [];
  let current = null;
  let optionKey = null;

  if (settings.mode === 'time') {
    options = [15, 30, 60, 120];
    current = settings.timeOption || 30;
    optionKey = 'timeOption';
  } else if (settings.mode === 'words') {
    options = [10, 25, 50, 100];
    current = settings.wordOption || 50;
    optionKey = 'wordOption';
  } else if (settings.mode === 'quote') {
    options = ['short', 'medium', 'long'];
    current = settings.quoteOption || 'medium';
    optionKey = 'quoteOption';
  }

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `config-btn${String(current) === String(opt) ? ' active' : ''}`;
    btn.textContent = String(opt);
    btn.addEventListener('click', () => {
      window.Settings.update({ [optionKey]: opt });
      updateConfigBarUI();
      restartTest();
    });
    subGroup.appendChild(btn);
  });

  if (settings.mode === 'custom') {
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'config-btn';
    editBtn.textContent = 'edit custom text';
    editBtn.addEventListener('click', () => openCustomModal());
    subGroup.appendChild(editBtn);
  }

  if (divider) divider.hidden = subGroup.children.length === 0;
}

function initButtons() {
  const restartBtn = document.getElementById('restartBtn');
  if (restartBtn) restartBtn.addEventListener('click', () => restartTest());

  const nextBtn = document.getElementById('btnNextTest');
  if (nextBtn) nextBtn.addEventListener('click', () => restartTest());

  const repeatBtn = document.getElementById('btnRepeatTest');
  if (repeatBtn) repeatBtn.addEventListener('click', () => repeatTest());

  const practiceBtn = document.getElementById('btnPracticeErrors');
  if (practiceBtn) practiceBtn.addEventListener('click', () => practiceErrors());

  const overlay = document.getElementById('unfocusedOverlay');
  if (overlay) {
    overlay.addEventListener('click', () => engine && engine.focusInput());
  }
}

/* ============================================================
   TEST LIFECYCLE
   ============================================================ */
function generateForSettings(settings) {
  const generated = window.WordGenerator.generate({
    mode: settings.mode,
    timeOption: settings.timeOption,
    wordOption: settings.wordOption,
    quoteOption: settings.quoteOption,
    practiceOption: settings.practiceOption,
    punctuation: settings.punctuation,
    numbers: settings.numbers,
    difficulty: settings.difficulty,
    customText: settings.customText
  });

  if (Array.isArray(generated)) {
    return { words: generated, author: '' };
  }
  return {
    words: (generated && generated.words) || [],
    author: (generated && generated.author) || ''
  };
}

function restartTest() {
  let settings = window.Settings.get();

  if (settings.mode === 'custom' && (!settings.customText || !settings.customText.trim())) {
    window.Settings.update({ mode: 'time' });
    settings = window.Settings.get();
    showToast('Custom text is empty — switched to time mode');
  }

  updateConfigBarUI();

  let generated = generateForSettings(settings);

  if (!generated.words || generated.words.length === 0) {
    window.Settings.update({ mode: 'time', timeOption: 30 });
    settings = window.Settings.get();
    generated = generateForSettings(settings);
  }

  currentWords = generated.words;
  currentTestOptions = {
    mode: settings.mode,
    timeOption: settings.timeOption,
    wordOption: settings.wordOption,
    quoteOption: settings.quoteOption,
    quoteAuthor: generated.author,
    customOption: settings.customText
  };
  lastTestSummary = null;

  showView('test');
  engine.start(currentWords, currentTestOptions);
}

function repeatTest() {
  if (!currentWords || currentWords.length === 0) {
    restartTest();
    return;
  }
  showView('test');
  engine.start(currentWords, {
    ...currentTestOptions,
    mode: currentTestOptions.mode || window.Settings.get().mode
  });
}

function practiceErrors() {
  const errors = (lastTestSummary && lastTestSummary.errorWords) || [];
  if (errors.length === 0) {
    restartTest();
    return;
  }

  const drill = [];
  let i = 0;
  while (drill.length < 24) {
    drill.push(errors[i % errors.length]);
    i++;
  }
  for (let j = drill.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [drill[j], drill[k]] = [drill[k], drill[j]];
  }

  currentWords = drill;
  currentTestOptions = {
    mode: 'practice',
    practiceOption: 'weak words',
    quoteAuthor: ''
  };
  lastTestSummary = null;

  showView('test');
  engine.start(currentWords, currentTestOptions);
  showToast('Practicing missed words');
}

function handleTestComplete(summary) {
  lastTestSummary = summary;
  const pbInfo = window.Statistics.saveResult(summary);

  // Populate the results view
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('resWpm', String(summary.wpm));
  setText('resAcc', `${summary.acc}%`);
  setText('resRawWpm', String(summary.rawWpm));
  setText('resConsistency', `${summary.consistency}%`);
  setText('resChars', `${summary.correctChars}/${summary.incorrectChars}/${summary.extraChars}/${summary.missedChars}`);
  setText('resTestType', summary.modeLabel || summary.mode);
  setText('resTime', `${summary.time}s`);

  const pbBanner = document.getElementById('resPbBanner');
  if (pbBanner) {
    pbBanner.hidden = !pbInfo.isNewPB;
    pbBanner.textContent = 'All-Time Personal Best!';
  }

  const practiceBtn = document.getElementById('btnPracticeErrors');
  if (practiceBtn) {
    practiceBtn.hidden = !(summary.errorWords && summary.errorWords.length > 0);
  }

  showView('results');

  setTimeout(() => {
    window.Statistics.drawWpmChart('resultsChartCanvas', summary.wpmHistory);
  }, 60);

  if (pbInfo.isNewPB) {
    setTimeout(() => showToast('New personal best!'), 250);
  }
}

/* ============================================================
   THEMES
   ============================================================ */
function populateThemeSelect() {
  const select = document.getElementById('themeSelect');
  if (!select) return;
  select.innerHTML = '';
  window.Settings.THEMES.forEach(theme => {
    const option = document.createElement('option');
    option.value = theme.id;
    option.textContent = theme.name.toLowerCase();
    select.appendChild(option);
  });
  select.value = window.Settings.get().theme;
}

function initThemeControls() {
  const select = document.getElementById('themeSelect');
  if (select) {
    select.addEventListener('change', () => setTheme(select.value));
  }
}

function setTheme(themeId) {
  const theme = window.Settings.THEMES.find(t => t.id === themeId);
  if (!theme) return;
  window.Settings.update({ theme: theme.id });
  syncThemeSelect();
  updateThemeGridActive();
  showToast(`theme: ${theme.name.toLowerCase()}`);
  redrawVisibleCharts();
}

function syncThemeSelect() {
  const select = document.getElementById('themeSelect');
  if (select) select.value = window.Settings.get().theme;
}

function updateThemeGridActive() {
  const current = window.Settings.get().theme;
  document.querySelectorAll('.theme-card').forEach(card => {
    card.classList.toggle('active', card.dataset.theme === current);
  });
}

function redrawVisibleCharts() {
  if (currentView === 'results' && lastTestSummary) {
    setTimeout(() => {
      window.Statistics.drawWpmChart('resultsChartCanvas', lastTestSummary.wpmHistory);
    }, 30);
  }
  if (currentView === 'stats') {
    setTimeout(() => {
      window.Statistics.drawProgressChart('statsChartCanvas', window.Statistics.getHistory());
    }, 30);
  }
}

/* ============================================================
   COMMAND PALETTE
   ============================================================ */
let activeCommands = [];
let commandSelected = 0;
let commandModal = null;
let commandInput = null;
let commandList = null;

function buildCommands() {
  const commands = [];

  window.Settings.THEMES.forEach(theme => {
    commands.push({
      label: `theme ${theme.name.toLowerCase()}`,
      category: 'theme',
      action: () => setTheme(theme.id)
    });
  });

  [15, 30, 60, 120].forEach(sec => {
    commands.push({
      label: `mode time ${sec}`,
      category: 'mode',
      action: () => {
        window.Settings.update({ mode: 'time', timeOption: sec });
        updateConfigBarUI();
        restartTest();
      }
    });
  });

  [10, 25, 50, 100].forEach(count => {
    commands.push({
      label: `mode words ${count}`,
      category: 'mode',
      action: () => {
        window.Settings.update({ mode: 'words', wordOption: count });
        updateConfigBarUI();
        restartTest();
      }
    });
  });

  ['short', 'medium', 'long'].forEach(len => {
    commands.push({
      label: `mode quote ${len}`,
      category: 'mode',
      action: () => {
        window.Settings.update({ mode: 'quote', quoteOption: len });
        updateConfigBarUI();
        restartTest();
      }
    });
  });

  commands.push({
    label: 'custom text...',
    category: 'mode',
    action: () => openCustomModal()
  });

  commands.push({
    label: 'toggle punctuation',
    category: 'setting',
    action: () => {
      window.Settings.update({ punctuation: !window.Settings.get().punctuation });
      updateConfigBarUI();
      if (currentView === 'test') restartTest();
    }
  });

  commands.push({
    label: 'toggle numbers',
    category: 'setting',
    action: () => {
      window.Settings.update({ numbers: !window.Settings.get().numbers });
      updateConfigBarUI();
      if (currentView === 'test') restartTest();
    }
  });

  commands.push({
    label: 'toggle smooth caret',
    category: 'setting',
    action: () => window.Settings.update({ smoothCaret: !window.Settings.get().smoothCaret })
  });

  commands.push({
    label: 'toggle focus mode',
    category: 'setting',
    action: () => window.Settings.update({ focusMode: !window.Settings.get().focusMode })
  });

  commands.push({
    label: 'toggle sound',
    category: 'setting',
    action: () => {
      const next = window.Settings.get().sound === false;
      window.Settings.update({ sound: next, soundOnClick: next ? 'click' : 'off' });
    }
  });

  commands.push({
    label: 'restart test',
    category: 'action',
    action: () => restartTest()
  });

  commands.push({
    label: 'repeat test',
    category: 'action',
    action: () => repeatTest()
  });

  commands.push({
    label: 'go to test',
    category: 'nav',
    action: () => restartTest()
  });

  commands.push({
    label: 'go to stats',
    category: 'nav',
    action: () => showView('stats')
  });

  commands.push({
    label: 'go to settings',
    category: 'nav',
    action: () => showView('settings')
  });

  commands.push({
    label: 'reset statistics',
    category: 'data',
    action: () => {
      window.Statistics.clearAllData();
      if (currentView === 'stats') renderStatsView();
      showToast('statistics cleared');
    }
  });

  commands.push({
    label: 'clear all data',
    category: 'data',
    action: clearAllData
  });

  return commands;
}

function renderCommands(query = '') {
  if (!commandList) return;
  commandList.innerHTML = '';

  const normalized = query.trim().toLowerCase();
  const tokens = normalized.split(/\s+/).filter(Boolean);
  const all = buildCommands();

  activeCommands = all.filter(cmd => {
    const haystack = `${cmd.label} ${cmd.category}`.toLowerCase();
    return tokens.every(token => haystack.includes(token));
  });

  commandSelected = 0;

  if (activeCommands.length === 0) {
    const li = document.createElement('li');
    li.className = 'command-empty';
    li.textContent = 'No matching commands found.';
    commandList.appendChild(li);
    return;
  }

  activeCommands.forEach((cmd, index) => {
    const li = document.createElement('li');
    li.className = `command-item${index === 0 ? ' selected' : ''}`;
    li.dataset.index = String(index);

    const label = document.createElement('span');
    label.textContent = cmd.label;
    const path = document.createElement('span');
    path.className = 'command-path';
    path.textContent = cmd.category;

    li.appendChild(label);
    li.appendChild(path);
    li.addEventListener('click', () => executeCommand(index));
    commandList.appendChild(li);
  });
}

function executeCommand(index) {
  const cmd = activeCommands[index];
  if (!cmd) return;
  closeCommandPalette(false);
  cmd.action();
  if (currentView === 'test' && engine && !engine.isTouchDevice() && !engine.isModalOpen() && !engine.isFinished) {
    setTimeout(() => engine.focusInput(), 30);
  }
}

function moveCommandSelection(delta) {
  if (!commandList) return;
  const items = commandList.querySelectorAll('.command-item');
  if (items.length === 0) return;
  const next = Math.min(Math.max(commandSelected + delta, 0), items.length - 1);
  if (next === commandSelected) return;
  items[commandSelected].classList.remove('selected');
  commandSelected = next;
  items[commandSelected].classList.add('selected');
  if (items[commandSelected].scrollIntoView) {
    items[commandSelected].scrollIntoView({ block: 'nearest' });
  }
}

function initCommandPalette() {
  commandModal = document.getElementById('commandPaletteModal');
  commandInput = document.getElementById('commandInput');
  commandList = document.getElementById('commandList');
  const closeBtn = document.getElementById('commandModalClose');

  if (!commandModal || !commandInput || !commandList) return;

  commandInput.addEventListener('input', () => renderCommands(commandInput.value));

  commandInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveCommandSelection(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveCommandSelection(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(commandSelected);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeCommandPalette();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', () => closeCommandPalette());

  commandModal.addEventListener('click', (e) => {
    if (e.target === commandModal) closeCommandPalette();
  });
}

function openCommandPalette() {
  if (!commandModal || !commandInput) return;
  if (currentView === 'test' && engine) engine.blurInput();
  commandModal.hidden = false;
  commandModal.classList.add('open');
  commandInput.value = '';
  renderCommands('');
  setTimeout(() => commandInput.focus(), 30);
}

function closeCommandPalette(restoreFocus = true) {
  if (!commandModal) return;
  commandModal.classList.remove('open');
  commandModal.hidden = true;
  if (restoreFocus && currentView === 'test' && engine && !engine.isFinished) {
    engine.focusInput();
  }
}

/* ============================================================
   CUSTOM TEXT MODAL
   ============================================================ */
let customModal = null;
let customTextarea = null;

function initCustomModal() {
  customModal = document.getElementById('customTextModal');
  customTextarea = document.getElementById('customTextInput');
  const applyBtn = document.getElementById('customApplyBtn');
  const cancelBtn = document.getElementById('customCancelBtn');
  const closeBtn = document.getElementById('customCloseBtn');

  if (!customModal) return;

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const value = customTextarea ? customTextarea.value.trim() : '';
      if (!value) {
        showToast('Enter some text to practice');
        if (customTextarea) customTextarea.focus();
        return;
      }
      window.Settings.update({ mode: 'custom', customText: value });
      updateConfigBarUI();
      closeCustomModal(false);
      restartTest();
      showToast('Custom text applied');
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      closeCustomModal();
      updateConfigBarUI();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      closeCustomModal();
      updateConfigBarUI();
    });
  }

  customModal.addEventListener('click', (e) => {
    if (e.target === customModal) {
      closeCustomModal();
      updateConfigBarUI();
    }
  });
}

function openCustomModal() {
  if (!customModal) return;
  if (currentView === 'test' && engine) engine.blurInput();
  customModal.hidden = false;
  customModal.classList.add('open');
  if (customTextarea) {
    customTextarea.value = window.Settings.get().customText || '';
    setTimeout(() => customTextarea.focus(), 30);
  }
}

function closeCustomModal(restoreFocus = true) {
  if (!customModal) return;
  customModal.classList.remove('open');
  customModal.hidden = true;
  if (restoreFocus && currentView === 'test' && engine && !engine.isFinished) {
    engine.focusInput();
  }
}

/* ============================================================
   GLOBAL SHORTCUTS
   ============================================================ */
function initGlobalShortcuts() {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModals = document.querySelectorAll('.modal-backdrop.open');
      if (openModals.length > 0) {
        e.preventDefault();
        openModals.forEach(modal => {
          if (modal.id === 'commandPaletteModal') closeCommandPalette();
          else if (modal.id === 'customTextModal') {
            closeCustomModal();
            updateConfigBarUI();
          } else {
            modal.classList.remove('open');
            modal.hidden = true;
          }
        });
      } else {
        e.preventDefault();
        openCommandPalette();
      }
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'P' || e.key === 'p')) {
      e.preventDefault();
      if (commandModal && commandModal.classList.contains('open')) closeCommandPalette();
      else openCommandPalette();
    }
  });
}

/* ============================================================
   STATS VIEW
   ============================================================ */
function initStatsView() {
  const clearBtn = document.getElementById('clearStatsBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      window.Statistics.clearAllData();
      renderStatsView();
      showToast('statistics cleared');
    });
  }
}

function formatModeLabel(item) {
  if (item.modeLabel) return item.modeLabel;
  const key = item.modeKey || item.mode || '';
  return formatModeKey(key);
}

function formatModeKey(key) {
  const parts = String(key).split(':');
  const mode = parts[0] || 'time';
  const option = parts[1] || '';
  if (mode === 'custom') return 'custom';
  if (mode === 'practice') return 'practice';
  if (!option) return mode;
  return `${mode} ${option}`;
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '—';
  try {
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' +
      date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (s < 60) return `${s}s`;
  const minutes = Math.floor(s / 60);
  const rest = s % 60;
  return rest > 0 ? `${minutes}m ${rest}s` : `${minutes}m`;
}

function renderStatsView() {
  const overviewEl = document.getElementById('statsOverview');
  const pbEl = document.getElementById('pbGrid');
  const historyEl = document.getElementById('statsHistory');
  const mistypeEl = document.getElementById('mistypeGrid');
  if (!overviewEl || !pbEl || !historyEl || !mistypeEl) return;

  const summary = window.Statistics.getSummaryStats();
  const history = window.Statistics.getHistory();

  // Overview cards
  overviewEl.innerHTML = '';
  const overviewCards = [
    ['tests completed', String(summary.totalTests)],
    ['average wpm', String(summary.avgWpm)],
    ['best wpm', String(summary.bestWpm)],
    ['average accuracy', `${summary.avgAcc}%`],
    ['time typed', formatDuration(summary.totalTime)]
  ];
  overviewCards.forEach(([label, value]) => {
    const card = document.createElement('div');
    card.className = 'overview-card';
    const l = document.createElement('span');
    l.className = 'overview-label';
    l.textContent = label;
    const v = document.createElement('span');
    v.className = 'overview-val';
    v.textContent = value;
    card.appendChild(l);
    card.appendChild(v);
    overviewEl.appendChild(card);
  });

  // Personal bests
  pbEl.innerHTML = '';
  const pbs = window.Statistics.getPersonalBests();
  const pbEntries = Object.entries(pbs).sort((a, b) => (b[1].wpm || 0) - (a[1].wpm || 0));
  if (pbEntries.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-note';
    empty.textContent = 'No personal bests yet — finish a test to set your first record.';
    pbEl.appendChild(empty);
  } else {
    pbEntries.forEach(([key, pb]) => {
      const card = document.createElement('div');
      card.className = 'pb-card';

      const mode = document.createElement('span');
      mode.className = 'pb-mode';
      mode.textContent = formatModeKey(key);

      const val = document.createElement('span');
      val.className = 'pb-val';
      val.textContent = `${pb.wpm || 0} wpm`;

      const meta = document.createElement('span');
      meta.className = 'pb-meta';
      meta.textContent = `${pb.acc || 0}% acc · ${formatDate(pb.date)}`;

      card.appendChild(mode);
      card.appendChild(val);
      card.appendChild(meta);
      pbEl.appendChild(card);
    });
  }

  // Recent tests table
  historyEl.innerHTML = '';
  if (history.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-note';
    empty.textContent = 'No tests recorded yet. Complete a typing test and it will appear here.';
    historyEl.appendChild(empty);
  } else {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    const table = document.createElement('table');
    table.className = 'stats-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['date', 'mode', 'wpm', 'raw', 'acc', 'consistency', 'time', 'chars'].forEach(label => {
      const th = document.createElement('th');
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    history.slice(0, 30).forEach(item => {
      const row = document.createElement('tr');

      const cells = [
        formatDate(item.date),
        formatModeLabel(item),
        String(item.wpm || 0),
        String(item.rawWpm || 0),
        `${item.acc || 0}%`,
        `${item.consistency || 0}%`,
        `${item.time || 0}s`,
        `${item.correctChars || 0}/${item.incorrectChars || 0}/${item.extraChars || 0}/${item.missedChars || 0}`
      ];

      cells.forEach((value, index) => {
        const td = document.createElement('td');
        td.textContent = value;
        if (index === 2) td.className = 'num';
        row.appendChild(td);
      });
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    historyEl.appendChild(wrap);
  }

  // Mistyped keys
  mistypeEl.innerHTML = '';
  const mistypes = window.Statistics.getMistypes();
  const mistypeEntries = Object.entries(mistypes).sort((a, b) => b[1] - a[1]).slice(0, 14);
  if (mistypeEntries.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-note';
    empty.textContent = 'No mistyped keys recorded yet.';
    mistypeEl.appendChild(empty);
  } else {
    mistypeEntries.forEach(([key, count]) => {
      const chip = document.createElement('span');
      chip.className = 'mistype-chip';
      const strong = document.createElement('strong');
      strong.textContent = key;
      chip.appendChild(strong);
      chip.appendChild(document.createTextNode(String(count)));
      mistypeEl.appendChild(chip);
    });
  }

  setTimeout(() => {
    window.Statistics.drawProgressChart('statsChartCanvas', history);
  }, 50);
}

/* ============================================================
   SETTINGS VIEW
   ============================================================ */
function initSettingsView() {
  const segmentedMap = {
    fontFamilyControl: 'fontFamily',
    fontSizeControl: 'fontSize',
    caretStyleControl: 'caretStyle',
    stopOnErrorControl: 'stopOnError'
  };

  Object.entries(segmentedMap).forEach(([id, key]) => {
    const control = document.getElementById(id);
    if (!control) return;
    control.addEventListener('click', (e) => {
      const btn = e.target.closest ? e.target.closest('.seg-btn') : null;
      if (!btn) return;
      window.Settings.update({ [key]: btn.dataset.value });
      syncSettingsControls();
      if (key === 'fontSize' && currentView === 'test' && engine) {
        setTimeout(() => engine.updateCaretPosition(), 30);
      }
    });
  });

  const checkboxMap = [
    ['chkSmoothCaret', 'smoothCaret'],
    ['chkLiveWpm', 'showLiveWpm'],
    ['chkLiveAcc', 'showLiveAcc'],
    ['chkFocusMode', 'focusMode'],
    ['chkConfidenceMode', 'confidenceMode'],
    ['chkFreedomMode', 'freedomMode']
  ];

  checkboxMap.forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', () => {
      window.Settings.update({ [key]: el.checked });
    });
  });

  const soundChk = document.getElementById('chkSound');
  if (soundChk) {
    soundChk.addEventListener('change', () => {
      window.Settings.update({
        sound: soundChk.checked,
        soundOnClick: soundChk.checked ? 'click' : 'off'
      });
    });
  }

  const exportBtn = document.getElementById('exportSettingsBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const ok = window.Settings.export();
      showToast(ok ? 'settings exported' : 'unable to export settings');
    });
  }

  const importBtn = document.getElementById('importSettingsBtn');
  const importInput = document.getElementById('importSettingsInput');
  if (importBtn && importInput) {
    importBtn.addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const ok = window.Settings.import(String(reader.result || ''));
        if (ok) {
          updateConfigBarUI();
          renderSettingsView();
          showToast('settings imported');
        } else {
          showToast('invalid settings file');
        }
      };
      reader.onerror = () => showToast('could not read that file');
      reader.readAsText(file);
      importInput.value = '';
    });
  }

  const clearAllBtn = document.getElementById('clearAllDataBtn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', clearAllData);
  }
}

function clearAllData() {
  window.Statistics.clearAllData();
  window.Settings.update({ ...window.Settings.DEFAULTS });
  updateConfigBarUI();
  syncSettingsControls();
  updateThemeGridActive();
  if (currentView === 'settings') renderSettingsView();
  if (currentView === 'stats') renderStatsView();
  showToast('all data cleared');
  if (currentView === 'test') restartTest();
}

function renderThemeGrid() {
  const grid = document.getElementById('themeGrid');
  if (!grid) return;
  const current = window.Settings.get().theme;
  grid.innerHTML = '';

  window.Settings.THEMES.forEach(theme => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `theme-card${theme.id === current ? ' active' : ''}`;
    card.dataset.theme = theme.id;

    const swatch = document.createElement('span');
    swatch.className = 'theme-swatch';
    [theme.bg, theme.main, theme.sub, theme.text, theme.error].forEach(color => {
      const i = document.createElement('i');
      i.style.backgroundColor = color;
      swatch.appendChild(i);
    });

    const name = document.createElement('span');
    name.className = 'theme-name';
    name.textContent = theme.name;

    card.appendChild(swatch);
    card.appendChild(name);
    card.addEventListener('click', () => setTheme(theme.id));
    grid.appendChild(card);
  });
}

function renderSettingsView() {
  renderThemeGrid();
  syncSettingsControls();
}

function syncSettingsControls() {
  const settings = window.Settings.get();

  const setChecked = (id, checked) => {
    const el = document.getElementById(id);
    if (el) el.checked = !!checked;
  };

  setChecked('chkSmoothCaret', settings.smoothCaret !== false);
  setChecked('chkSound', settings.sound !== false && settings.soundOnClick !== 'off');
  setChecked('chkLiveWpm', settings.showLiveWpm !== false);
  setChecked('chkLiveAcc', settings.showLiveAcc !== false);
  setChecked('chkFocusMode', !!settings.focusMode);
  setChecked('chkConfidenceMode', !!settings.confidenceMode);
  setChecked('chkFreedomMode', !!settings.freedomMode);

  const syncSegmented = (id, value) => {
    const control = document.getElementById(id);
    if (!control) return;
    control.querySelectorAll('.seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.value === String(value));
    });
  };

  syncSegmented('fontFamilyControl', settings.fontFamily);
  syncSegmented('fontSizeControl', settings.fontSize);
  syncSegmented('caretStyleControl', settings.caretStyle);
  syncSegmented('stopOnErrorControl', settings.stopOnError);
}

function syncFromSettings() {
  updateConfigBarUI();
  syncSettingsControls();
  syncThemeSelect();
  updateThemeGridActive();
}

/* ============================================================
   TOASTS
   ============================================================ */
function showToast(message, duration = 2000) {
  if (!message) return;
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 260);
  }, duration);
}
