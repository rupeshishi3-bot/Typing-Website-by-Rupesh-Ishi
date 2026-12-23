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
    ghostCaret: document.getElementById('ghostCaret'),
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
  initDailyHud();

  window.restartTest = restartTest;
  window.repeatTest = repeatTest;
  window.practiceErrors = practiceErrors;
  window.openCommandPalette = openCommandPalette;
  window.closeCommandPalette = closeCommandPalette;
  window.openCustomModal = openCustomModal;
  window.closeCustomModal = closeCustomModal;
  window.setTheme = setTheme;
  window.startSmartDrill = startSmartDrill;
  window.downloadScorecardPNG = downloadScorecardPNG;
  window.splitIntoChapters = splitIntoChapters;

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

  const drillBtn = document.getElementById('btnWeaknessDrill');
  if (drillBtn) {
    drillBtn.addEventListener('click', () => startSmartDrill());
  }
}

function addConfigOption(container, label, active, onClick, title) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `config-btn${active ? ' active' : ''}`;
  btn.textContent = label;
  if (title) btn.title = title;
  btn.addEventListener('click', onClick);
  container.appendChild(btn);
  return btn;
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

  if (settings.mode === 'time') {
    [15, 30, 60, 120].forEach(sec => {
      addConfigOption(subGroup, String(sec), Number(settings.timeOption || 30) === sec, () => {
        window.Settings.update({ timeOption: sec });
        updateConfigBarUI();
        restartTest();
      }, `${sec} seconds`);
    });
  } else if (settings.mode === 'words') {
    [10, 25, 50, 100].forEach(count => {
      addConfigOption(subGroup, String(count), Number(settings.wordOption || 50) === count, () => {
        window.Settings.update({ wordOption: count });
        updateConfigBarUI();
        restartTest();
      }, `${count} words`);
    });
  } else if (settings.mode === 'quote') {
    ['short', 'medium', 'long'].forEach(len => {
      addConfigOption(subGroup, len, String(settings.quoteOption || 'medium') === len, () => {
        window.Settings.update({ quoteOption: len });
        updateConfigBarUI();
        restartTest();
      });
    });
  } else if (settings.mode === 'code') {
    const languages = [
      ['javascript', 'js'],
      ['python', 'py'],
      ['html', 'html/css'],
      ['cpp', 'c++']
    ];
    languages.forEach(([id, label]) => {
      addConfigOption(subGroup, label, String(settings.codeLanguage || 'javascript') === id, () => {
        window.Settings.update({ mode: 'code', codeLanguage: id });
        updateConfigBarUI();
        restartTest();
      }, `${label} snippets`);
    });
  } else if (settings.mode === 'exam') {
    [5, 10, 15].forEach(min => {
      addConfigOption(subGroup, `${min}m`, Number(settings.examOption || 5) === min, () => {
        window.Settings.update({ mode: 'exam', examOption: min });
        updateConfigBarUI();
        restartTest();
      }, `${min} minute exam`);
    });
    [35, 40].forEach(target => {
      addConfigOption(subGroup, `${target} wpm`, Number(settings.examTarget || 35) === target, () => {
        window.Settings.update({ mode: 'exam', examTarget: target });
        updateConfigBarUI();
        restartTest();
      }, `Pass target ${target} WPM`);
    });
    addConfigOption(subGroup, 'strict lock', settings.strictExamLock !== false, () => {
      const next = !(window.Settings.get().strictExamLock !== false);
      window.Settings.update({ strictExamLock: next });
      updateConfigBarUI();
      showToast(next ? 'Strict Exam Lock: on' : 'Strict Exam Lock: off');
    }, 'Disable backspace during exam');

    const categorySelect = document.createElement('select');
    categorySelect.className = 'config-select';
    categorySelect.setAttribute('aria-label', 'Exam category');
    [
      ['ssc', 'SSC'],
      ['banking', 'Banking'],
      ['court', 'Court'],
      ['data-entry', 'Data Entry']
    ].forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      categorySelect.appendChild(option);
    });
    categorySelect.value = settings.examCategory || 'ssc';
    categorySelect.addEventListener('change', () => {
      window.Settings.update({ mode: 'exam', examCategory: categorySelect.value });
      updateConfigBarUI();
      restartTest();
    });
    subGroup.appendChild(categorySelect);
  } else if (settings.mode === 'custom') {
    addConfigOption(subGroup, 'edit custom text', false, () => openCustomModal());
    const chapters = Array.isArray(settings.customChapters)
      ? settings.customChapters.filter(ch => ch && typeof ch.text === 'string' && ch.text.trim())
      : [];
    if (chapters.length > 1) {
      const idx = Math.max(0, Math.min(Number(settings.customChapterIdx) || 0, chapters.length - 1));
      addConfigOption(subGroup, '\u2039', false, () => changeCustomChapter(-1), 'Previous chapter');
      addConfigOption(subGroup, `ch ${idx + 1}/${chapters.length}`, true, () => {}, 'Current chapter checkpoint');
      addConfigOption(subGroup, '\u203a', false, () => changeCustomChapter(1), 'Next chapter');
    }
  }

  if (divider) divider.hidden = subGroup.children.length === 0;
}

function changeCustomChapter(delta) {
  const settings = window.Settings.get();
  const chapters = Array.isArray(settings.customChapters)
    ? settings.customChapters.filter(ch => ch && typeof ch.text === 'string' && ch.text.trim())
    : [];
  if (chapters.length === 0) return;
  const current = Math.max(0, Math.min(Number(settings.customChapterIdx) || 0, chapters.length - 1));
  const next = (current + delta + chapters.length) % chapters.length;
  const chapter = chapters[next];
  window.Settings.update({
    mode: 'custom',
    customText: chapter.text,
    customChapterIdx: next
  });
  updateConfigBarUI();
  if (currentView === 'test') restartTest();
  showToast(`Chapter ${next + 1}/${chapters.length}: ${chapter.title || 'Untitled'}`);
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

  const drillResultsBtn = document.getElementById('btnSmartDrillResults');
  if (drillResultsBtn) drillResultsBtn.addEventListener('click', () => startSmartDrill());

  const downloadBtn = document.getElementById('btnDownloadScorecard');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (!lastTestSummary) {
        showToast('No result to export yet');
        return;
      }
      downloadScorecardPNG(lastTestSummary);
    });
  }

  const overlay = document.getElementById('unfocusedOverlay');
  if (overlay) {
    overlay.addEventListener('click', () => engine && engine.focusInput());
  }
}

/* ============================================================
   TEST LIFECYCLE
   ============================================================ */
function getCustomChapterState(settings) {
  const chapters = Array.isArray(settings.customChapters)
    ? settings.customChapters.filter(ch => ch && typeof ch.text === 'string' && ch.text.trim())
    : [];
  if (chapters.length === 0) {
    return {
      text: settings.customText || '',
      chapterIndex: null,
      chapterCount: 0
    };
  }
  const idx = Math.max(0, Math.min(Number(settings.customChapterIdx) || 0, chapters.length - 1));
  return {
    text: chapters[idx].text.trim(),
    chapterIndex: idx,
    chapterCount: chapters.length
  };
}

function generateForSettings(settings, customInfo = null) {
  const customText = customInfo ? customInfo.text : (settings.customText || '');
  const generated = window.WordGenerator.generate({
    mode: settings.mode,
    timeOption: settings.mode === 'exam'
      ? (Number(settings.examOption) || 5) * 60
      : settings.timeOption,
    wordOption: settings.wordOption,
    quoteOption: settings.quoteOption,
    practiceOption: settings.practiceOption,
    codeLanguage: settings.codeLanguage,
    examCategory: settings.examCategory,
    examOption: settings.examOption,
    punctuation: settings.punctuation,
    numbers: settings.numbers,
    difficulty: settings.difficulty,
    customText
  });

  if (Array.isArray(generated)) {
    return { words: generated, author: '', lines: null, language: null };
  }
  return {
    words: (generated && generated.words) || [],
    author: (generated && generated.author) || '',
    lines: (generated && generated.lines) || null,
    language: (generated && generated.language) || null
  };
}

function restartTest() {
  let settings = window.Settings.get();
  let customInfo = { text: settings.customText || '', chapterIndex: null, chapterCount: 0 };

  if (settings.mode === 'custom') {
    customInfo = getCustomChapterState(settings);
    if (!customInfo.text || !customInfo.text.trim()) {
      window.Settings.update({ mode: 'time' });
      settings = window.Settings.get();
      customInfo = { text: '', chapterIndex: null, chapterCount: 0 };
      showToast('Custom text is empty — switched to time mode');
    }
  }

  updateConfigBarUI();

  let generated = generateForSettings(settings, customInfo);

  if (!generated.words || generated.words.length === 0) {
    window.Settings.update({ mode: 'time', timeOption: 30 });
    settings = window.Settings.get();
    customInfo = { text: '', chapterIndex: null, chapterCount: 0 };
    generated = generateForSettings(settings, customInfo);
  }

  const isCode = settings.mode === 'code';
  const codeLines = isCode ? (generated.lines || generated.words) : null;
  currentWords = isCode ? codeLines : generated.words;
  currentTestOptions = {
    mode: settings.mode,
    timeOption: settings.mode === 'exam'
      ? (Number(settings.examOption) || 5) * 60
      : settings.timeOption,
    wordOption: settings.wordOption,
    quoteOption: settings.quoteOption,
    quoteAuthor: generated.author,
    customOption: customInfo.text || null,
    codeLanguage: settings.codeLanguage,
    codeLines,
    examCategory: settings.examCategory,
    examOption: settings.examOption,
    examTarget: settings.examTarget,
    customChapterIndex: customInfo.chapterIndex,
    customChapterCount: customInfo.chapterCount
  };
  lastTestSummary = null;

  showView('test');
  engine.start(currentWords, currentTestOptions);
}

function startSmartDrill() {
  if (!window.Statistics || typeof window.Statistics.getWeaknessProfile !== 'function') {
    showToast('Smart drill unavailable');
    return;
  }
  const profile = window.Statistics.getWeaknessProfile(3) || [];
  const units = profile.map(item => item.unit).filter(Boolean);
  const settings = window.Settings.get();
  const generated = window.WordGenerator.generate({
    mode: 'drill',
    weaknessUnits: units,
    difficulty: settings.difficulty
  });
  const words = Array.isArray(generated) ? generated : ((generated && generated.words) || []);
  if (words.length === 0) {
    showToast('Not enough typing data yet');
    return;
  }

  currentWords = words;
  currentTestOptions = {
    mode: 'drill',
    practiceOption: 'smart drill',
    weaknessUnits: units,
    quoteAuthor: '',
    wordOption: words.length
  };
  lastTestSummary = null;

  showView('test');
  engine.start(currentWords, currentTestOptions);
  if (units.length > 0) {
    const labels = profile.slice(0, 3).map(item => item.unit).join(', ');
    showToast(`Smart drill: ${labels}`);
  } else {
    showToast('Smart drill: baseline practice');
  }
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
  setText('resRawWpm', String(summary.grossWpm !== undefined && summary.mode === 'exam' ? summary.grossWpm : summary.rawWpm));
  setText('resRawWpmLabel', summary.mode === 'exam' ? 'gross wpm' : 'raw wpm');
  setText('resConsistency', `${summary.consistency}%`);
  setText('resChars', `${summary.correctChars}/${summary.incorrectChars}/${summary.extraChars}/${summary.missedChars}`);
  setText('resTestType', summary.modeLabel || summary.mode);
  setText('resTime', `${summary.time}s`);

  const pbBanner = document.getElementById('resPbBanner');
  if (pbBanner) {
    pbBanner.hidden = !pbInfo.isNewPB;
    pbBanner.textContent = 'All-Time Personal Best!';
  }

  renderExamScorecard(summary);
  updateDailyHud();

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

function renderExamScorecard(summary) {
  const section = document.getElementById('examResultSection');
  if (!section) return;
  section.innerHTML = '';

  if (!summary || summary.mode !== 'exam') {
    section.hidden = true;
    section.classList.remove('pass', 'fail');
    return;
  }

  const passed = !!summary.examPassed;
  const target = Number(summary.examTarget) || 35;
  section.hidden = false;
  section.classList.toggle('pass', passed);
  section.classList.toggle('fail', !passed);

  const head = document.createElement('div');
  head.className = 'exam-card-head';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'exam-card-title-wrap';
  const eyebrow = document.createElement('span');
  eyebrow.className = 'exam-eyebrow';
  eyebrow.textContent = 'Official Exam Scorecard';
  const title = document.createElement('h3');
  title.className = 'exam-card-title';
  const catLabel = summary.examCategory === 'data-entry'
    ? 'Data Entry'
    : String(summary.examCategory || 'ssc').toUpperCase();
  title.textContent = `${catLabel} ${summary.examOption || 5} Minute Exam`;
  titleWrap.appendChild(eyebrow);
  titleWrap.appendChild(title);

  const badge = document.createElement('span');
  badge.className = `exam-badge ${passed ? 'pass' : 'fail'}`;
  badge.textContent = `${passed ? 'PASS' : 'FAIL'} · TARGET ${target} WPM`;

  head.appendChild(titleWrap);
  head.appendChild(badge);

  const metrics = document.createElement('div');
  metrics.className = 'exam-metrics';
  const items = [
    ['Net WPM', String(summary.netWpm !== undefined ? summary.netWpm : summary.wpm), 'official penalty formula'],
    ['Gross WPM', String(summary.grossWpm !== undefined ? summary.grossWpm : summary.rawWpm), 'all keystrokes'],
    ['Accuracy', `${summary.acc}%`, ''],
    ['Errors', String(summary.errorsCount !== undefined ? summary.errorsCount : (summary.incorrectChars || 0)), 'penalty count'],
    ['Consistency', `${summary.consistency}%`, ''],
    ['Duration', `${summary.examOption || 5} min`, summary.strictExamLock === false ? 'lock off' : 'strict lock on']
  ];
  items.forEach(([label, value, note]) => {
    const item = document.createElement('div');
    item.className = 'exam-metric';
    const l = document.createElement('span');
    l.className = 'exam-metric-label';
    l.textContent = label;
    const v = document.createElement('strong');
    v.className = 'exam-metric-val';
    v.textContent = value;
    item.appendChild(l);
    item.appendChild(v);
    if (note) {
      const n = document.createElement('small');
      n.className = 'exam-metric-note';
      n.textContent = note;
      item.appendChild(n);
    }
    metrics.appendChild(item);
  });

  const foot = document.createElement('div');
  foot.className = 'exam-card-foot';
  foot.textContent = `Net WPM = Gross WPM − (errors ÷ minutes) · Pass target ${target} WPM`;

  section.appendChild(head);
  section.appendChild(metrics);
  section.appendChild(foot);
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

  [['javascript', 'javascript'], ['python', 'python'], ['html', 'html css'], ['cpp', 'c++']].forEach(([lang, label]) => {
    commands.push({
      label: `mode code ${label}`,
      category: 'mode',
      action: () => {
        window.Settings.update({ mode: 'code', codeLanguage: lang });
        updateConfigBarUI();
        restartTest();
      }
    });
  });

  [5, 10, 15].forEach(min => {
    commands.push({
      label: `mode exam ${min} min`,
      category: 'mode',
      action: () => {
        window.Settings.update({ mode: 'exam', examOption: min });
        updateConfigBarUI();
        restartTest();
      }
    });
  });

  [['ssc', 'ssc'], ['banking', 'banking'], ['court', 'court'], ['data-entry', 'data entry']].forEach(([id, label]) => {
    commands.push({
      label: `exam category ${label}`,
      category: 'mode',
      action: () => {
        window.Settings.update({ mode: 'exam', examCategory: id });
        updateConfigBarUI();
        restartTest();
      }
    });
  });

  [35, 40].forEach(target => {
    commands.push({
      label: `exam target ${target} wpm`,
      category: 'mode',
      action: () => {
        window.Settings.update({ mode: 'exam', examTarget: target });
        updateConfigBarUI();
        restartTest();
      }
    });
  });

  commands.push({
    label: 'smart weakness drill',
    category: 'mode',
    action: () => startSmartDrill()
  });

  commands.push({
    label: 'custom text...',
    category: 'mode',
    action: () => openCustomModal()
  });

  commands.push({
    label: 'toggle finger guide',
    category: 'setting',
    action: () => {
      window.Settings.update({ fingerGuide: !window.Settings.get().fingerGuide });
    }
  });

  ['off', 'pb', '40', '60', '80', '100'].forEach(option => {
    commands.push({
      label: `ghost pacer ${option === 'pb' ? 'personal best' : option}`,
      category: 'setting',
      action: () => {
        window.Settings.update({ ghostPacer: option });
        showToast(`Ghost pacer: ${option === 'pb' ? 'personal best' : option}`);
      }
    });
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
let customFileInput = null;
let customChapterSelect = null;
let customChapterRow = null;
let customFileStatus = null;
let customModalChapters = [];
let customModalChapterIdx = 0;
let customModalSourceName = '';
let customModalFromUpload = false;

function initCustomModal() {
  customModal = document.getElementById('customTextModal');
  customTextarea = document.getElementById('customTextInput');
  const applyBtn = document.getElementById('customApplyBtn');
  const cancelBtn = document.getElementById('customCancelBtn');
  const closeBtn = document.getElementById('customCloseBtn');
  const uploadBtn = document.getElementById('customUploadBtn');
  customFileInput = document.getElementById('customFileInput');
  customChapterSelect = document.getElementById('customChapterSelect');
  customChapterRow = document.getElementById('customChapterRow');
  customFileStatus = document.getElementById('customFileStatus');

  if (!customModal) return;

  if (uploadBtn && customFileInput) {
    uploadBtn.addEventListener('click', () => customFileInput.click());
    customFileInput.addEventListener('change', () => {
      const file = customFileInput.files && customFileInput.files[0];
      if (!file) return;
      const validName = /\.(txt|md|markdown)$/i.test(file.name || '');
      const validType = /^text\/(plain|markdown)$/i.test(file.type || '');
      if (!validName && !validType) {
        showToast('Please upload a .txt or .md file');
        customFileInput.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '').replace(/\r\n/g, '\n').trim();
        if (!text) {
          showToast('That file is empty');
          return;
        }
        customModalSourceName = file.name || 'uploaded-document';
        customModalFromUpload = true;
        customModalChapters = splitIntoChapters(text, customModalSourceName);
        customModalChapterIdx = 0;
        if (customTextarea && customModalChapters[0]) {
          customTextarea.value = customModalChapters[0].text;
        }
        updateCustomChapterUI();
        if (customModalChapters.length > 1) {
          showToast(`Loaded ${customModalSourceName} · split into ${customModalChapters.length} chapters`);
        } else {
          showToast(`Loaded ${customModalSourceName}`);
        }
      };
      reader.onerror = () => showToast('Could not read that file');
      reader.readAsText(file);
      customFileInput.value = '';
    });
  }

  if (customChapterSelect) {
    customChapterSelect.addEventListener('change', () => {
      const nextIdx = Math.max(0, Math.min(Number(customChapterSelect.value) || 0, customModalChapters.length - 1));
      if (customTextarea && customModalChapters[customModalChapterIdx]) {
        const currentVal = customTextarea.value.trim();
        if (currentVal) customModalChapters[customModalChapterIdx].text = currentVal;
      }
      customModalChapterIdx = nextIdx;
      if (customTextarea && customModalChapters[customModalChapterIdx]) {
        customTextarea.value = customModalChapters[customModalChapterIdx].text;
      }
      updateCustomChapterUI();
    });
  }

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const value = customTextarea ? customTextarea.value.trim() : '';
      if (!value) {
        showToast('Enter some text to practice');
        if (customTextarea) customTextarea.focus();
        return;
      }

      let storedChapters = [];
      let chapterIdx = 0;
      let finalText = value;
      let sourceName = customModalSourceName;

      if (customModalChapters.length > 0) {
        const edited = {
          title: customModalChapters[customModalChapterIdx].title || 'Part',
          text: value
        };
        customModalChapters[customModalChapterIdx] = edited;
        const chapters = customModalChapters.filter(ch => ch.text && ch.text.trim());
        if (chapters.length > 1) {
          const idx = Math.max(0, Math.min(customModalChapterIdx, chapters.length - 1));
          storedChapters = chapters;
          chapterIdx = idx;
          finalText = chapters[idx].text;
        } else if (chapters.length === 1) {
          finalText = chapters[0].text;
          storedChapters = [];
          chapterIdx = 0;
        }
        if (!sourceName) sourceName = 'Document';
      } else {
        const chunks = splitIntoChapters(value, 'Custom text');
        if (chunks.length > 1) {
          storedChapters = chunks;
          chapterIdx = 0;
          finalText = chunks[0].text;
          if (!sourceName) sourceName = 'Pasted text';
        }
      }

      window.Settings.update({
        mode: 'custom',
        customText: finalText,
        customChapters: storedChapters,
        customChapterIdx: chapterIdx,
        customSourceName: sourceName
      });
      updateConfigBarUI();
      closeCustomModal(false);
      restartTest();
      if (storedChapters.length > 1) {
        showToast(`Custom text applied · ${storedChapters.length} chapter checkpoints (chapter ${chapterIdx + 1})`);
      } else {
        showToast('Custom text applied');
      }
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

function updateCustomChapterUI() {
  if (customChapterRow && customChapterSelect) {
    customChapterRow.hidden = customModalChapters.length <= 1;
    customChapterSelect.innerHTML = '';
    customModalChapters.forEach((chapter, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      const words = chapter.text.trim() ? chapter.text.trim().split(/\s+/).length : 0;
      opt.textContent = `${idx + 1}. ${chapter.title || 'Part'} (${words} words)`;
      customChapterSelect.appendChild(opt);
    });
    customChapterSelect.value = String(customModalChapterIdx);
  }
  if (customFileStatus) {
    if (customModalChapters.length > 1) {
      customFileStatus.textContent = `${customModalSourceName || 'Document'} · ${customModalChapters.length} chapters`;
    } else if (customModalSourceName) {
      customFileStatus.textContent = customModalSourceName;
    } else {
      customFileStatus.textContent = 'or paste notes / articles below';
    }
  }
}

function openCustomModal() {
  if (!customModal) return;
  if (currentView === 'test' && engine) engine.blurInput();
  const settings = window.Settings.get();
  const chapters = Array.isArray(settings.customChapters)
    ? settings.customChapters.filter(ch => ch && typeof ch.text === 'string' && ch.text.trim())
    : [];
  if (chapters.length > 0) {
    customModalChapters = chapters.map((ch, i) => ({
      title: ch.title || `Part ${i + 1}`,
      text: ch.text.trim()
    }));
    customModalChapterIdx = Math.max(0, Math.min(Number(settings.customChapterIdx) || 0, customModalChapters.length - 1));
    customModalSourceName = settings.customSourceName || '';
    customModalFromUpload = true;
    if (customTextarea) customTextarea.value = customModalChapters[customModalChapterIdx].text;
  } else {
    customModalChapters = [];
    customModalChapterIdx = 0;
    customModalSourceName = settings.customSourceName || '';
    customModalFromUpload = false;
    if (customTextarea) customTextarea.value = settings.customText || '';
  }
  updateCustomChapterUI();
  customModal.hidden = false;
  customModal.classList.add('open');
  if (customTextarea) setTimeout(() => customTextarea.focus(), 30);
}

function splitIntoChapters(rawText, sourceName = '') {
  const clean = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  const baseName = sourceName ? sourceName.replace(/\.[^.]+$/, '') : 'Part';
  if (clean.length <= 900) {
    return [{ title: baseName || 'Full text', text: clean }];
  }

  const lines = clean.split('\n');
  const headingIdx = [];
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (/^#{1,3}\s+\S/.test(t) || /^(chapter|lesson|part|unit)\s+[0-9ivxlc]+\b/i.test(t)) {
      headingIdx.push(i);
    }
  }

  let chapters = [];
  if (headingIdx.length >= 2) {
    if (headingIdx[0] > 0) {
      const intro = lines.slice(0, headingIdx[0]).join('\n').trim();
      if (intro.length > 120) chapters.push({ title: 'Introduction', text: intro });
    }
    for (let h = 0; h < headingIdx.length; h++) {
      const start = headingIdx[h];
      const end = h + 1 < headingIdx.length ? headingIdx[h + 1] : lines.length;
      const heading = lines[start].trim().replace(/^#{1,3}\s+/, '');
      const body = lines.slice(start + 1, end).join('\n').trim();
      if (!body) continue;
      const chunks = chunkDocumentText(body, 700, 120);
      chunks.forEach((text, idx) => {
        chapters.push({
          title: chunks.length > 1 ? `${heading} (${idx + 1})` : heading,
          text
        });
      });
    }
  }

  if (chapters.length === 0) {
    const chunks = chunkDocumentText(clean, 700, 120);
    chapters = chunks.map((text, idx) => ({
      title: chunks.length > 1 ? `${baseName || 'Part'} ${idx + 1}` : baseName || 'Full text',
      text
    }));
  }

  return chapters.filter(ch => ch.text && ch.text.trim()).slice(0, 120);
}

function chunkDocumentText(text, target = 700, maxChunks = 120) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (clean.length <= target * 1.4) return [clean];

  const paragraphs = clean.split(/\n\s*\n+/).map(p => p.trim()).filter(Boolean);
  const chunks = [];
  let current = '';

  const push = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };
  const appendPiece = (piece) => {
    if (!piece) return;
    if (!current) current = piece;
    else if ((current.length + 2 + piece.length) <= target * 1.4) current += '\n\n' + piece;
    else {
      push();
      current = piece;
    }
  };

  paragraphs.forEach(paragraph => {
    if (paragraph.length <= target * 1.4) {
      appendPiece(paragraph);
      return;
    }
    push();
    const sentences = paragraph.match(/[^.!?\n]+[.!?]*\s*/g) || [paragraph];
    let part = '';
    const flushPart = () => {
      if (part.trim()) chunks.push(part.trim());
      part = '';
    };
    sentences.forEach(sentence => {
      if (part.length + sentence.length > target * 1.25 && part.trim()) flushPart();
      if (sentence.length > target * 1.6) {
        flushPart();
        for (let i = 0; i < sentence.length; i += target) {
          const piece = sentence.slice(i, i + target).trim();
          if (piece) chunks.push(piece);
        }
      } else {
        part += sentence;
      }
    });
    flushPart();
  });
  push();
  return chunks.filter(Boolean).slice(0, maxChunks);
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
      updateDailyHud();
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

  renderKeyHeatmap();

  setTimeout(() => {
    window.Statistics.drawProgressChart('statsChartCanvas', history);
  }, 50);
}

function renderKeyHeatmap() {
  const container = document.getElementById('keyboardHeatmap');
  if (!container) return;
  const stats = (window.Statistics && typeof window.Statistics.getKeyStats === 'function')
    ? window.Statistics.getKeyStats()
    : {};
  const normalize = (window.Statistics && typeof window.Statistics.normalizeKey === 'function')
    ? window.Statistics.normalizeKey
    : (ch) => String(ch || '').toLowerCase();

  container.innerHTML = '';
  const rows = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
    [' ']
  ];

  rows.forEach(row => {
    const rowEl = document.createElement('div');
    rowEl.className = 'heat-row';
    row.forEach(key => {
      const lookup = key === ' ' ? ' ' : normalize(key);
      const entry = stats[lookup];
      const hits = Number(entry && entry.hits) || 0;
      const errors = Number(entry && entry.errors) || 0;
      const attempts = hits + errors;
      const keyEl = document.createElement('div');
      keyEl.className = `heat-key${key === ' ' ? ' heat-space' : ''}`;
      keyEl.textContent = key === ' ' ? 'space' : key.toUpperCase();
      keyEl.tabIndex = 0;

      if (attempts > 0) {
        const acc = Math.max(0, Math.min(100, (hits / attempts) * 100));
        const hue = Math.round((acc / 100) * 120);
        const count = Math.max(Number(entry && entry.count) || attempts, 1);
        const avgMs = Math.round((Number(entry && entry.timeMs) || 0) / count);
        keyEl.style.background = `hsla(${hue}, 64%, 42%, 0.5)`;
        keyEl.style.borderColor = `hsla(${hue}, 70%, 56%, 0.92)`;
        keyEl.dataset.accuracy = String(Math.round(acc * 10) / 10);
        const tip = `${key === ' ' ? 'SPACE' : key.toUpperCase()} · ${acc.toFixed(1)}% accuracy · ${attempts} presses · ${avgMs}ms avg`;
        keyEl.dataset.tip = tip;
        keyEl.title = tip;
        keyEl.setAttribute('aria-label', tip);
      } else {
        keyEl.classList.add('heat-empty');
        const tip = `${key === ' ' ? 'SPACE' : key.toUpperCase()} · no data yet`;
        keyEl.dataset.tip = tip;
        keyEl.title = tip;
        keyEl.setAttribute('aria-label', tip);
      }
      rowEl.appendChild(keyEl);
    });
    container.appendChild(rowEl);
  });
}

/* ============================================================
   SETTINGS VIEW
   ============================================================ */
function initSettingsView() {
  const segmentedMap = {
    fontFamilyControl: 'fontFamily',
    fontSizeControl: 'fontSize',
    caretStyleControl: 'caretStyle',
    stopOnErrorControl: 'stopOnError',
    ghostPacerControl: 'ghostPacer',
    examTargetControl: 'examTarget'
  };

  Object.entries(segmentedMap).forEach(([id, key]) => {
    const control = document.getElementById(id);
    if (!control) return;
    control.addEventListener('click', (e) => {
      const btn = e.target.closest ? e.target.closest('.seg-btn') : null;
      if (!btn) return;
      let value = btn.dataset.value;
      if (key === 'examTarget') value = Number(value);
      window.Settings.update({ [key]: value });
      syncSettingsControls();
      updateConfigBarUI();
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
    ['chkFreedomMode', 'freedomMode'],
    ['chkFingerGuide', 'fingerGuide'],
    ['chkStrictExamLock', 'strictExamLock']
  ];

  checkboxMap.forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', () => {
      window.Settings.update({ [key]: el.checked });
    });
  });

  const dailyGoalSelect = document.getElementById('dailyGoalSelect');
  if (dailyGoalSelect) {
    dailyGoalSelect.addEventListener('change', () => {
      window.Settings.update({ dailyGoalMinutes: Number(dailyGoalSelect.value) || 15 });
      updateDailyHud();
    });
  }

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
  setChecked('chkFingerGuide', !!settings.fingerGuide);
  setChecked('chkStrictExamLock', settings.strictExamLock !== false);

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
  syncSegmented('ghostPacerControl', settings.ghostPacer || 'off');
  syncSegmented('examTargetControl', settings.examTarget || 35);

  const dailyGoalSelect = document.getElementById('dailyGoalSelect');
  if (dailyGoalSelect) {
    dailyGoalSelect.value = String(Number(settings.dailyGoalMinutes) || 15);
  }
}

function syncFromSettings() {
  updateConfigBarUI();
  syncSettingsControls();
  syncThemeSelect();
  updateThemeGridActive();
  applyFingerGuide();
  updateDailyHud();
}

/* ============================================================
   DAILY STREAK + GOAL HUD
   ============================================================ */
function initDailyHud() {
  renderFingerGuide();
  applyFingerGuide();
  updateDailyHud();
  window.addEventListener('typing-stats-updated', updateDailyHud);
  window.addEventListener('storage', (e) => {
    if (e && e.key && String(e.key).startsWith('rupesh_typing_')) {
      updateDailyHud();
      if (currentView === 'stats') renderStatsView();
    }
  });
}

function updateDailyHud() {
  const hud = document.getElementById('dailyHud');
  const streakEl = document.getElementById('dailyStreakCount');
  const fill = document.getElementById('dailyGoalFill');
  const text = document.getElementById('dailyGoalText');
  if (!hud && !streakEl && !fill && !text) return;

  const settings = window.Settings.get();
  const goalMinutes = Math.max(1, Number(settings.dailyGoalMinutes) || 15);
  let progress = {
    seconds: 0,
    words: 0,
    tests: 0,
    percent: 0,
    streak: 0,
    goalMinutes
  };
  try {
    if (window.Statistics && typeof window.Statistics.getTodayProgress === 'function') {
      progress = window.Statistics.getTodayProgress(goalMinutes);
    }
  } catch (e) { /* ignore */ }

  const formatTime = (seconds) => {
    const s = Math.max(0, Math.round(Number(seconds) || 0));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rest = s % 60;
    return rest > 0 ? `${m}m ${rest}s` : `${m}m`;
  };

  if (streakEl) streakEl.textContent = String(progress.streak || 0);
  if (fill) fill.style.width = `${Math.max(0, Math.min(100, progress.percent || 0))}%`;
  if (text) text.textContent = `${formatTime(progress.seconds)} / ${goalMinutes}m`;
  if (hud) {
    hud.classList.toggle('goal-met', (progress.percent || 0) >= 100);
    hud.title = `Daily streak: ${progress.streak || 0} day${(progress.streak || 0) === 1 ? '' : 's'} · Today: ${progress.words || 0} words across ${progress.tests || 0} tests · Goal: ${goalMinutes} min (${progress.percent || 0}%)`;
  }
}

/* ============================================================
   FINGER GUIDE
   ============================================================ */
function renderFingerGuide() {
  const el = document.getElementById('fingerGuide');
  if (!el || el.children.length > 0) return;

  const zones = [
    { keys: ['a'], label: 'L pinky', cls: 'fg-l-pinky' },
    { keys: ['s'], label: 'L ring', cls: 'fg-l-ring' },
    { keys: ['d'], label: 'L middle', cls: 'fg-l-middle' },
    { keys: ['f', 'g'], label: 'L index', cls: 'fg-l-index' },
    { keys: ['h', 'j'], label: 'R index', cls: 'fg-r-index' },
    { keys: ['k'], label: 'R middle', cls: 'fg-r-middle' },
    { keys: ['l'], label: 'R ring', cls: 'fg-r-ring' },
    { keys: [';'], label: 'R pinky', cls: 'fg-r-pinky' }
  ];

  zones.forEach(zone => {
    const group = document.createElement('div');
    group.className = `fg-zone ${zone.cls}`;
    const keyRow = document.createElement('div');
    keyRow.className = 'fg-keys';
    zone.keys.forEach(key => {
      const keyEl = document.createElement('span');
      keyEl.className = 'fg-key';
      keyEl.textContent = key.toUpperCase();
      keyEl.title = zone.label;
      keyRow.appendChild(keyEl);
    });
    const label = document.createElement('span');
    label.className = 'fg-label';
    label.textContent = zone.label;
    group.appendChild(keyRow);
    group.appendChild(label);
    el.appendChild(group);
  });
}

function applyFingerGuide() {
  const el = document.getElementById('fingerGuide');
  if (!el) return;
  renderFingerGuide();
  const settings = window.Settings.get();
  el.hidden = !settings.fingerGuide;
}

/* ============================================================
   SCORE CARD PNG EXPORT (HTML5 CANVAS)
   ============================================================ */
function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function formatScorecardDate(timestamp) {
  const date = new Date(timestamp || Date.now());
  if (isNaN(date.getTime())) return '—';
  try {
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch (e) {
    return date.toISOString().slice(0, 10);
  }
}

function downloadScorecardPNG(summary) {
  if (!summary) return false;
  try {
    const canvas = document.createElement('canvas');
    const W = 1200;
    const H = 800;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    // Dark themed background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#25272c');
    bg.addColorStop(0.55, '#1d1f23');
    bg.addColorStop(1, '#141518');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle accent glow
    const glow = ctx.createRadialGradient(180, 120, 10, 180, 120, 520);
    glow.addColorStop(0, 'rgba(226,183,20,0.14)');
    glow.addColorStop(1, 'rgba(226,183,20,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Frame
    ctx.strokeStyle = '#e2b714';
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, 34, 34, W - 68, H - 68, 28);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, 50, 50, W - 100, H - 100, 20);
    ctx.stroke();

    // Header
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2b714';
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText('rupesh typing', 82, 106);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9a9da3';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText('OFFICIAL SCORE CARD', 1118, 104);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(82, 136);
    ctx.lineTo(1118, 136);
    ctx.stroke();

    // Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#858890';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText('CERTIFICATE OF TYPING PERFORMANCE', 82, 188);

    // Giant WPM
    const wpmValue = summary.wpm !== undefined && summary.wpm !== null ? summary.wpm : 0;
    const bigNumber = String(wpmValue);
    ctx.fillStyle = '#f2f2ef';
    ctx.font = '700 184px "JetBrains Mono", monospace';
    ctx.fillText(bigNumber, 76, 408);
    const numberWidth = ctx.measureText(bigNumber).width;

    ctx.fillStyle = '#e2b714';
    ctx.font = '700 40px "JetBrains Mono", monospace';
    ctx.fillText('WPM', 76 + Math.min(numberWidth, 420) + 22, 408);

    ctx.fillStyle = '#9a9da3';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(
      summary.mode === 'exam' ? 'NET WPM · OFFICIAL ERROR-PENALTY FORMULA' : 'WORDS PER MINUTE',
      82,
      452
    );

    // Exam pass/fail badge or raw info on left lower block
    if (summary.mode === 'exam') {
      const passed = !!summary.examPassed;
      const target = Number(summary.examTarget) || 35;
      const badgeColor = passed ? '#3fbf7f' : '#d9534f';
      ctx.fillStyle = badgeColor;
      drawRoundedRectPath(ctx, 82, 500, 300, 56, 10);
      ctx.fill();
      ctx.fillStyle = '#121316';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${passed ? 'PASS' : 'FAIL'} · TARGET ${target} WPM`, 232, 535);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#aeb1b7';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(
        `Gross ${summary.grossWpm !== undefined ? summary.grossWpm : summary.rawWpm} WPM · Errors ${summary.errorsCount !== undefined ? summary.errorsCount : 0}`,
        82,
        594
      );
    } else {
      ctx.fillStyle = '#aeb1b7';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(`Raw ${summary.rawWpm || 0} WPM · ${summary.time || 0}s`, 82, 520);
      ctx.fillStyle = '#6f7278';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText('Practice makes progress.', 82, 554);
    }

    // Right metric cards
    const cards = [
      ['ACCURACY', `${summary.acc !== undefined ? summary.acc : 0}%`],
      ['CONSISTENCY', `${summary.consistency !== undefined ? summary.consistency : 0}%`],
      ['MODE', summary.mode === 'exam'
        ? `exam · ${summary.examOption || 5} min`
        : (summary.modeLabel || summary.mode || '—')],
      ['DATE', formatScorecardDate(summary.date)],
      ['TEST TYPE', summary.mode === 'exam'
        ? `target ${summary.examTarget || 35} wpm`
        : (summary.option !== undefined ? String(summary.option) : (summary.mode || '—'))]
    ];

    const cardX = 690;
    const cardW = 430;
    const cardH = 82;
    const cardGap = 12;
    let cardY = 176;
    cards.forEach(([label, value]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#858890';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(label, cardX + 20, cardY + 27);

      ctx.fillStyle = '#f2f2ef';
      let valueSize = 28;
      ctx.font = `700 ${valueSize}px "JetBrains Mono", monospace`;
      while (ctx.measureText(value).width > cardW - 40 && valueSize > 15) {
        valueSize -= 2;
        ctx.font = `700 ${valueSize}px "JetBrains Mono", monospace`;
      }
      ctx.fillText(String(value), cardX + 20, cardY + 62);
      cardY += cardH + cardGap;
    });

    // Footer
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.moveTo(82, 714);
    ctx.lineTo(1118, 714);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6f7278';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('Generated locally in your browser · zero servers', 82, 746);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#e2b714';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText('Rupesh Ishi Typing', 1118, 746);

    const filename = `rupesh-typing-scorecard-${Date.now()}.png`;
    const trigger = (href) => {
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    };

    if (typeof canvas.toBlob === 'function' &&
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function') {
      canvas.toBlob((blob) => {
        if (!blob) {
          try { trigger(canvas.toDataURL('image/png')); } catch (e) { /* ignore */ }
          return;
        }
        const url = URL.createObjectURL(blob);
        trigger(url);
        setTimeout(() => {
          try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
        }, 1200);
      }, 'image/png');
    } else {
      trigger(canvas.toDataURL('image/png'));
    }

    showToast('Score card PNG downloaded');
    return true;
  } catch (e) {
    showToast('Score card download unavailable');
    return false;
  }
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
