/**
 * App Orchestrator — view routing, config bar, command palette, custom text,
 * theme switching, results screen, stats view, and settings view.
 */

let engine = null;
let currentWords = [];
let currentTestOptions = {};
let lastTestSummary = null;
let lastGamificationResult = null;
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
    onComplete: handleTestComplete,
    onCombo: handleComboUpdate,
    onWordError: handleWordError
  });

  initNavigation();
  initModeControls();
  initButtons();
  initThemeControls();
  initThemePicker();
  initCommandPalette();
  initCustomModal();
  initStatsView();
  initSettingsView();
  initGlobalShortcuts();
  initDailyHud();
  initQuickLaunch();
  initDailyChallenge();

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
  window.openThemePicker = openThemePicker;
  window.closeThemePicker = closeThemePicker;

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

function addConfigSelect(container, options, currentValue, onChange, ariaLabel) {
  const select = document.createElement('select');
  select.className = 'config-select';
  select.setAttribute('aria-label', ariaLabel || 'Select option');
  options.forEach(([value, label]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  });
  select.value = String(currentValue);
  select.addEventListener('change', () => onChange(select.value));
  container.appendChild(select);
  return select;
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

  if (settings.mode === 'time' || settings.mode === 'words') {
    if (settings.mode === 'time') {
      [15, 30, 60, 120].forEach(sec => {
        addConfigOption(subGroup, String(sec), Number(settings.timeOption || 30) === sec, () => {
          window.Settings.update({ timeOption: sec });
          updateConfigBarUI();
          restartTest();
        }, `${sec} seconds`);
      });
    } else {
      [10, 25, 50, 100].forEach(count => {
        addConfigOption(subGroup, String(count), Number(settings.wordOption || 50) === count, () => {
          window.Settings.update({ wordOption: count });
          updateConfigBarUI();
          restartTest();
        }, `${count} words`);
      });
    }
    addConfigSelect(subGroup, [
      ['everyday', 'words: everyday'],
      ['tech', 'tech & coding'],
      ['science', 'science & GK'],
      ['advanced', 'hard vocab'],
      ['all', 'all mixed']
    ], settings.wordPack || 'everyday', (value) => {
      window.Settings.update({ wordPack: value });
      updateConfigBarUI();
      restartTest();
    }, 'Vocabulary pack');
  } else if (settings.mode === 'quote') {
    ['short', 'medium', 'long'].forEach(len => {
      addConfigOption(subGroup, len, String(settings.quoteOption || 'medium') === len, () => {
        window.Settings.update({ quoteOption: len });
        updateConfigBarUI();
        restartTest();
      });
    });
    addConfigSelect(subGroup, [
      ['all', 'topic: all'],
      ['tech', 'tech & AI'],
      ['success', 'success & mindset'],
      ['philosophy', 'philosophy'],
      ['programming', 'programming wisdom'],
      ['movies', 'movie & book lines']
    ], settings.quoteTopic || 'all', (value) => {
      window.Settings.update({ quoteTopic: value });
      updateConfigBarUI();
      restartTest();
    }, 'Quote topic');
  } else if (settings.mode === 'code') {
    const languages = [
      ['javascript', 'js'],
      ['python', 'py'],
      ['html', 'html/css'],
      ['cpp', 'c++'],
      ['sql', 'sql']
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
    quoteTopic: settings.quoteTopic,
    practiceOption: settings.practiceOption,
    codeLanguage: settings.codeLanguage,
    examCategory: settings.examCategory,
    examOption: settings.examOption,
    examTarget: settings.examTarget,
    wordPack: settings.wordPack,
    punctuation: settings.punctuation,
    numbers: settings.numbers,
    difficulty: settings.difficulty,
    customText
  });

  if (Array.isArray(generated)) {
    return { words: generated, author: '', lines: null, language: null, title: '', benchmark35: '', benchmark40: '' };
  }
  return {
    words: (generated && generated.words) || [],
    author: (generated && generated.author) || '',
    lines: (generated && generated.lines) || null,
    language: (generated && generated.language) || null,
    title: (generated && generated.title) || '',
    benchmark35: (generated && generated.benchmark35) || '',
    benchmark40: (generated && generated.benchmark40) || ''
  };
}

function renderExamPassageStrip() {
  const strip = document.getElementById('examPassageStrip');
  if (!strip) return;
  if (!currentTestOptions || currentTestOptions.mode !== 'exam') {
    strip.hidden = true;
    strip.innerHTML = '';
    return;
  }
  const category = currentTestOptions.examCategory === 'data-entry'
    ? 'Data Entry'
    : String(currentTestOptions.examCategory || 'ssc').toUpperCase();
  const title = currentTestOptions.examPassageTitle || 'Competitive Exam Passage';
  const b35 = currentTestOptions.examBenchmark35 || '35 WPM · 175 words in 5 min';
  const b40 = currentTestOptions.examBenchmark40 || '40 WPM · 200 words in 5 min';
  strip.innerHTML = '';
  const titleSpan = document.createElement('span');
  titleSpan.className = 'exam-strip-title';
  const icon = document.createElement('span');
  icon.textContent = '📜 ';
  icon.setAttribute('aria-hidden', 'true');
  const strong = document.createElement('strong');
  strong.textContent = title;
  titleSpan.appendChild(icon);
  titleSpan.appendChild(strong);

  const catSpan = document.createElement('span');
  catSpan.className = 'exam-strip-cat';
  catSpan.textContent = `${category} · ${currentTestOptions.examOption || 5} min · target ${currentTestOptions.examTarget || 35} WPM`;

  const benchWrap = document.createElement('span');
  benchWrap.className = 'exam-strip-benchmarks';
  [b35, b40].forEach(text => {
    const pill = document.createElement('span');
    pill.className = 'benchmark-pill';
    pill.textContent = text;
    benchWrap.appendChild(pill);
  });

  strip.appendChild(titleSpan);
  strip.appendChild(catSpan);
  strip.appendChild(benchWrap);
  strip.hidden = false;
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
    examPassageTitle: generated.title || '',
    examBenchmark35: generated.benchmark35 || '',
    examBenchmark40: generated.benchmark40 || '',
    customChapterIndex: customInfo.chapterIndex,
    customChapterCount: customInfo.chapterCount
  };
  lastTestSummary = null;
  lastGamificationResult = null;

  renderExamPassageStrip();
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
  lastGamificationResult = null;

  renderExamPassageStrip();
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
  renderExamPassageStrip();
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
  lastGamificationResult = null;

  renderExamPassageStrip();
  showView('test');
  engine.start(currentWords, currentTestOptions);
  showToast('Practicing missed words');
}

function handleTestComplete(summary) {
  lastTestSummary = summary;
  const pbInfo = window.Statistics.saveResult(summary);

  // XP, levels and achievement badges are recorded after the daily log updates.
  lastGamificationResult = null;
  try {
    if (window.Gamification && typeof window.Gamification.recordTest === 'function') {
      lastGamificationResult = window.Gamification.recordTest(summary);
    }
  } catch (e) { lastGamificationResult = null; }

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
    pbBanner.classList.remove('celebrate');
    if (pbInfo.isNewPB) {
      void pbBanner.offsetWidth;
      pbBanner.classList.add('celebrate');
    }
  }

  renderResultsXp(lastGamificationResult);
  renderExamScorecard(summary);
  updateDailyHud();
  updateDailyChallengeCard();

  const practiceBtn = document.getElementById('btnPracticeErrors');
  if (practiceBtn) {
    practiceBtn.hidden = !(summary.errorWords && summary.errorWords.length > 0);
  }

  showView('results');

  setTimeout(() => {
    window.Statistics.drawWpmChart('resultsChartCanvas', summary.wpmHistory);
  }, 60);

  if (pbInfo.isNewPB) {
    launchConfetti();
    setTimeout(() => showToast('New personal best! 🎉'), 250);
  }

  if (lastGamificationResult) {
    const g = lastGamificationResult;
    if (g.leveledUp) {
      if (!pbInfo.isNewPB) launchConfetti();
      setTimeout(() => showToast(`Level up! ${g.newLevel.icon} ${g.newLevel.title}`), 650);
    }
    (g.badgesUnlocked || []).forEach((badge, index) => {
      setTimeout(() => showToast(`${badge.icon} Achievement unlocked: ${badge.name}`), 950 + index * 700);
    });
  }
}

function renderResultsXp(result) {
  const strip = document.getElementById('resXpStrip');
  if (!strip) return;
  if (!result) {
    strip.hidden = true;
    strip.innerHTML = '';
    return;
  }
  const level = result.newLevel;
  strip.innerHTML = '';

  const gain = document.createElement('span');
  gain.className = 'xp-gain';
  gain.textContent = `+${result.xpGained} XP`;

  const levelPill = document.createElement('span');
  levelPill.className = 'xp-level-pill';
  levelPill.textContent = `${level.icon} Lv ${level.level} · ${level.title}`;

  strip.appendChild(gain);
  strip.appendChild(levelPill);

  if (result.leveledUp) {
    const up = document.createElement('span');
    up.className = 'xp-levelup-pill';
    up.textContent = `⬆ Level up! ${result.levelTitleBefore} → ${result.levelTitleAfter}`;
    strip.appendChild(up);
  }

  const unlocked = result.badgesUnlocked || [];
  if (unlocked.length > 0) {
    const badgesWrap = document.createElement('span');
    badgesWrap.className = 'res-badges-inline';
    unlocked.forEach(badge => {
      const chip = document.createElement('span');
      chip.className = 'res-badge-chip';
      chip.style.setProperty('--chip-c1', badge.colors ? badge.colors[0] : 'var(--main-color)');
      chip.style.setProperty('--chip-c2', badge.colors ? badge.colors[1] : 'var(--accent-2)');
      chip.textContent = `${badge.icon} ${badge.name}`;
      badgesWrap.appendChild(chip);
    });
    strip.appendChild(badgesWrap);
  }

  strip.hidden = false;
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
  if (summary.examPassageTitle) {
    const passageLine = document.createElement('span');
    passageLine.className = 'exam-passage-title';
    passageLine.textContent = `Passage: ${summary.examPassageTitle}`;
    titleWrap.appendChild(passageLine);
  }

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
  if (summary.examBenchmark35 || summary.examBenchmark40) {
    const bench = document.createElement('div');
    bench.className = 'exam-card-benchmarks';
    [summary.examBenchmark35, summary.examBenchmark40].filter(Boolean).forEach(text => {
      const pill = document.createElement('span');
      pill.className = 'benchmark-pill';
      pill.textContent = text;
      bench.appendChild(pill);
    });
    section.appendChild(head);
    section.appendChild(metrics);
    section.appendChild(foot);
    section.appendChild(bench);
    return;
  }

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
  updateThemePickerActive();
  updateThemeSwatchButton();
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

/* ============================================================
   THEME STUDIO PICKER MODAL
   ============================================================ */
let themePickerModal = null;
let themePickerGrid = null;

function initThemePicker() {
  themePickerModal = document.getElementById('themePickerModal');
  themePickerGrid = document.getElementById('themePickerGrid');
  const openBtn = document.getElementById('themePickerBtn');
  const closeBtn = document.getElementById('themePickerClose');

  if (openBtn) openBtn.addEventListener('click', () => openThemePicker());
  if (closeBtn) closeBtn.addEventListener('click', () => closeThemePicker());
  if (themePickerModal) {
    themePickerModal.addEventListener('click', (e) => {
      if (e.target === themePickerModal) closeThemePicker();
    });
  }
  updateThemeSwatchButton();
}

function renderThemePickerGrid() {
  if (!themePickerGrid) return;
  const current = window.Settings.get().theme;
  themePickerGrid.innerHTML = '';

  window.Settings.THEMES.forEach(theme => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `theme-picker-item${theme.id === current ? ' active' : ''}`;
    item.dataset.theme = theme.id;
    item.setAttribute('aria-pressed', theme.id === current ? 'true' : 'false');
    item.setAttribute('aria-label', `Apply ${theme.name} theme`);
    item.style.setProperty('--tp-bg', theme.bg);
    item.style.setProperty('--tp-panel', theme.bg);
    item.style.setProperty('--tp-main', theme.main);
    item.style.setProperty('--tp-accent2', theme.accent2 || theme.main);
    item.style.setProperty('--tp-accent3', theme.accent3 || theme.sub);
    item.style.setProperty('--tp-text', theme.text);
    item.style.setProperty('--tp-sub', theme.sub);
    item.style.setProperty('--tp-error', theme.error || '#ff5d73');

    const swatchColors = [theme.bg, theme.main, theme.accent2 || theme.main, theme.accent3 || theme.sub, theme.text, theme.error || '#ff5d73'];
    item.innerHTML = `
      <span class="tp-preview" aria-hidden="true">
        <span class="tp-preview-bar"><i></i><i></i><i></i></span>
        <span class="tp-preview-word"><b>type</b><em>fast</em><small>flow</small><span class="tp-preview-caret"></span></span>
      </span>
      <span class="tp-info">
        <span class="tp-name-row">
          <strong class="tp-name"></strong>
          <span class="tp-mode-chip">${theme.light ? '☀ light' : '☾ dark'}</span>
        </span>
        <span class="tp-tagline"></span>
      </span>
      <span class="tp-swatches" aria-hidden="true">${swatchColors.map(color => `<i style="background:${color}"></i>`).join('')}</span>
      <span class="tp-check" aria-hidden="true">✓</span>
    `;
    const nameEl = item.querySelector('.tp-name');
    const tagEl = item.querySelector('.tp-tagline');
    if (nameEl) nameEl.textContent = theme.name;
    if (tagEl) tagEl.textContent = theme.tagline || '';

    item.addEventListener('click', () => {
      setTheme(theme.id);
    });
    themePickerGrid.appendChild(item);
  });
}

function updateThemePickerActive() {
  if (!themePickerGrid) return;
  const current = window.Settings.get().theme;
  themePickerGrid.querySelectorAll('.theme-picker-item').forEach(item => {
    const isActive = item.dataset.theme === current;
    item.classList.toggle('active', isActive);
    item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

function updateThemeSwatchButton() {
  const btn = document.getElementById('themePickerBtn');
  if (!btn) return;
  const theme = window.Settings.THEMES.find(t => t.id === window.Settings.get().theme) || window.Settings.THEMES[0];
  if (!theme) return;
  btn.style.setProperty('--sw-bg', theme.bg);
  btn.style.setProperty('--sw-main', theme.main);
  btn.style.setProperty('--sw-accent', theme.accent2 || theme.main);
}

function openThemePicker() {
  if (!themePickerModal) return;
  if (currentView === 'test' && engine) {
    try { engine.blurInput(); } catch (e) { /* ignore */ }
  }
  renderThemePickerGrid();
  themePickerModal.hidden = false;
  themePickerModal.classList.add('open');
}

function closeThemePicker(restoreFocus = true) {
  if (!themePickerModal) return;
  themePickerModal.classList.remove('open');
  themePickerModal.hidden = true;
  if (restoreFocus && currentView === 'test' && engine && !engine.isFinished) {
    engine.focusInput();
  }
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
   QUICK LAUNCH PILLS
   ============================================================ */
function applyQuickSettings(patch, message) {
  window.Settings.update(patch);
  updateConfigBarUI();
  restartTest();
  if (message) showToast(message);
}

function initQuickLaunch() {
  document.querySelectorAll('.quick-pill[data-quick]').forEach(btn => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.quick;
      if (kind === 'sprint15') {
        applyQuickSettings({ mode: 'time', timeOption: 15 }, '15s Sprint started');
      } else if (kind === 'classic30') {
        applyQuickSettings({ mode: 'time', timeOption: 30 }, '30s Classic started');
      } else if (kind === 'codejs') {
        applyQuickSettings({ mode: 'code', codeLanguage: 'javascript' }, 'Code JS snippet loaded');
      } else if (kind === 'exam35') {
        applyQuickSettings({ mode: 'exam', examOption: 5, examTarget: 35 }, 'Exam simulation · 35 WPM target');
      } else if (kind === 'weakness') {
        startSmartDrill();
      }
    });
  });
}

/* ============================================================
   COMBO STREAK HUD + ERROR SHAKE
   ============================================================ */
let lastComboValue = 0;
let lastComboToast = 0;

function handleComboUpdate(detail) {
  const combo = Math.max(0, Number(detail && detail.combo) || 0);
  const maxCombo = Math.max(0, Number(detail && detail.maxCombo) || 0);
  const tier = Number(detail && detail.tier) || 0;
  const badge = document.getElementById('comboBadge');
  if (!badge) return;
  const countEl = document.getElementById('comboCount');
  if (countEl) countEl.textContent = String(combo);
  badge.dataset.tier = String(tier);
  badge.dataset.active = combo > 0 ? 'true' : 'false';
  badge.classList.toggle('tier-hot', tier >= 10);
  badge.classList.toggle('max-tier', tier >= 100);
  badge.title = `Combo streak: ${combo}x · best ${maxCombo}x — complete words without mistakes to build it`;

  if (combo === 0) {
    lastComboValue = 0;
    lastComboToast = 0;
    badge.classList.remove('pop');
    return;
  }

  if (combo > lastComboValue) {
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
  }
  lastComboValue = combo;

  if ((combo === 10 || combo === 25 || combo === 50 || combo === 100) && combo !== lastComboToast) {
    lastComboToast = combo;
    const labels = { 10: '10x combo! Heating up 🔥', 25: '25x combo! On fire ⚡', 50: '50x combo! Unstoppable 🌈', 100: '100x LEGENDARY COMBO! 👑' };
    showToast(labels[combo] || `${combo}x combo!`);
  }
}

function handleWordError() {
  const box = document.getElementById('typingBox');
  if (!box) return;
  box.classList.remove('input-error');
  void box.offsetWidth;
  box.classList.add('input-error');
  setTimeout(() => box.classList.remove('input-error'), 260);
}

/* ============================================================
   CONFETTI BURST (NEW PB / LEVEL UP)
   ============================================================ */
function launchConfetti() {
  if (typeof document === 'undefined' || !document.body) return;
  try {
    const existing = document.getElementById('confettiCanvas');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const canvas = document.createElement('canvas');
    canvas.id = 'confettiCanvas';
    canvas.className = 'confetti-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      return;
    }

    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    const w = (typeof window !== 'undefined' && window.innerWidth) || 1024;
    const h = (typeof window !== 'undefined' && window.innerHeight) || 768;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);

    const cssVars = ['--main-color', '--accent-2', '--accent-3', '--error-color', '--caret-color'];
    const colors = [];
    try {
      const styles = window.getComputedStyle(document.documentElement);
      cssVars.forEach(name => {
        const val = styles.getPropertyValue(name).trim();
        if (val) colors.push(val);
      });
    } catch (e) { /* ignore */ }
    ['#f6c453', '#ff5d73', '#22d3ee', '#a78bfa', '#34d399', '#fb7185', '#f97316'].forEach(c => colors.push(c));

    const particles = [];
    const count = 150;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const speed = 3 + Math.random() * 10;
      particles.push({
        x: w / 2 + (Math.random() - 0.5) * 100,
        y: h * 0.34 + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 4 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.34,
        shape: Math.random() < 0.32 ? 'circle' : 'rect'
      });
    }

    const start = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const duration = 2300;
    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      ctx.clearRect(0, 0, w, h);
      if (progress >= 1) {
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        return;
      }
      const alpha = Math.max(0, 1 - Math.pow(progress, 2));
      particles.forEach(p => {
        p.vy += 0.3;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size * 1.3, p.size * 0.66);
        }
        ctx.restore();
      });
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(tick);
      } else {
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(tick);
  } catch (e) { /* confetti is purely decorative */ }
}

/* ============================================================
   DAILY CHALLENGE CARD
   ============================================================ */
const DAILY_COLLAPSE_KEY = 'rupesh_typing_daily_collapsed_v1';
let dailyChallengeCollapsed = false;

function getTodayChallenge() {
  const challenges = [
    {
      title: 'Warm-Up Sprint',
      desc: 'Complete at least 1 typing test today to wake up your fingers.',
      metric: 'tests', target: 1, unit: 'test',
      actionLabel: 'start 30s sprint',
      setup: { mode: 'time', timeOption: 30 }
    },
    {
      title: 'Word Flood',
      desc: 'Type 250 words today across one or more tests.',
      metric: 'words', target: 250, unit: 'words',
      actionLabel: 'start 60s flood',
      setup: { mode: 'time', timeOption: 60 }
    },
    {
      title: 'Steady Focus',
      desc: 'Practice for 3 minutes today — calm rhythm beats rushed bursts.',
      metric: 'seconds', target: 180, unit: 'seconds',
      actionLabel: 'start 60s focus block',
      setup: { mode: 'time', timeOption: 60 }
    },
    {
      title: 'Triple Threat',
      desc: 'Complete 3 typing tests today to build momentum.',
      metric: 'tests', target: 3, unit: 'tests',
      actionLabel: 'start 15s sprint',
      setup: { mode: 'time', timeOption: 15 }
    },
    {
      title: 'Precision Practice',
      desc: 'Type 150 words today with clean, steady keystrokes.',
      metric: 'words', target: 150, unit: 'words',
      actionLabel: 'start 50-word test',
      setup: { mode: 'words', wordOption: 50 }
    }
  ];
  const dayNumber = Math.floor(Date.now() / 86400000);
  return challenges[((dayNumber % challenges.length) + challenges.length) % challenges.length];
}

function formatChallengeTime(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  if (m <= 0) return `${rest}s`;
  return rest > 0 ? `${m}m ${rest}s` : `${m}m`;
}

function getDailyProgressValue(challenge, progress) {
  if (challenge.metric === 'seconds') return Number(progress.seconds) || 0;
  if (challenge.metric === 'words') return Number(progress.words) || 0;
  return Number(progress.tests) || 0;
}

function updateDailyChallengeCard() {
  const card = document.getElementById('dailyChallengeCard');
  const titleEl = document.getElementById('dailyChallengeTitle');
  const descEl = document.getElementById('dailyChallengeDesc');
  const fillEl = document.getElementById('dailyChallengeFill');
  const progressEl = document.getElementById('dailyChallengeProgress');
  const startBtn = document.getElementById('dailyChallengeStart');
  const headlineEl = document.getElementById('dailyChallengeHeadline');
  const streakEl = document.getElementById('dailyChallengeStreak');
  const toggle = document.getElementById('dailyChallengeToggle');
  const body = document.getElementById('dailyChallengeBody');
  if (!card || !titleEl) return;

  const challenge = getTodayChallenge();
  const settings = window.Settings ? window.Settings.get() : {};
  const goalMinutes = Math.max(1, Number(settings.dailyGoalMinutes) || 15);
  let progress = { seconds: 0, words: 0, tests: 0, percent: 0, streak: 0, goalMinutes };
  try {
    if (window.Statistics && typeof window.Statistics.getTodayProgress === 'function') {
      progress = window.Statistics.getTodayProgress(goalMinutes);
    }
  } catch (e) { /* ignore */ }

  const raw = Math.max(0, getDailyProgressValue(challenge, progress));
  const percent = Math.min(100, Math.round((raw / challenge.target) * 100));
  const completed = raw >= challenge.target;
  const pctText = challenge.metric === 'seconds'
    ? `${formatChallengeTime(Math.min(raw, challenge.target))} / ${formatChallengeTime(challenge.target)}`
    : `${Math.min(raw, challenge.target)} / ${challenge.target} ${challenge.unit}`;

  titleEl.textContent = challenge.title;
  if (descEl) descEl.textContent = challenge.desc;
  if (fillEl) fillEl.style.width = `${percent}%`;
  if (progressEl) progressEl.textContent = completed ? `✓ ${pctText}` : pctText;
  if (startBtn) startBtn.textContent = completed ? 'play again' : challenge.actionLabel;
  if (headlineEl) {
    headlineEl.textContent = completed
      ? 'Completed — streak secured! Keep practising'
      : `Today's mission · ${percent}% complete`;
  }
  if (streakEl) {
    const streak = Number(progress.streak) || 0;
    streakEl.textContent = `🔥 ${streak} day${streak === 1 ? '' : 's'} streak`;
  }
  card.classList.toggle('completed', completed);
  card.classList.toggle('collapsed', dailyChallengeCollapsed);
  if (body) body.hidden = dailyChallengeCollapsed;
  if (toggle) toggle.setAttribute('aria-expanded', dailyChallengeCollapsed ? 'false' : 'true');
}

function initDailyChallenge() {
  const toggle = document.getElementById('dailyChallengeToggle');
  const startBtn = document.getElementById('dailyChallengeStart');
  try {
    dailyChallengeCollapsed = localStorage.getItem(DAILY_COLLAPSE_KEY) === '1';
  } catch (e) { dailyChallengeCollapsed = false; }

  if (toggle) {
    toggle.addEventListener('click', () => {
      dailyChallengeCollapsed = !dailyChallengeCollapsed;
      try {
        localStorage.setItem(DAILY_COLLAPSE_KEY, dailyChallengeCollapsed ? '1' : '0');
      } catch (e) { /* ignore */ }
      updateDailyChallengeCard();
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      const challenge = getTodayChallenge();
      applyQuickSettings(challenge.setup, `Daily Challenge: ${challenge.title}`);
    });
  }

  window.addEventListener('typing-stats-updated', updateDailyChallengeCard);
  updateDailyChallengeCard();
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

  [['javascript', 'javascript'], ['python', 'python'], ['html', 'html css'], ['cpp', 'c++'], ['sql', 'sql']].forEach(([lang, label]) => {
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
    label: 'quick 15s sprint',
    category: 'mode',
    action: () => {
      window.Settings.update({ mode: 'time', timeOption: 15 });
      updateConfigBarUI();
      restartTest();
    }
  });

  commands.push({
    label: 'quick code js',
    category: 'mode',
    action: () => {
      window.Settings.update({ mode: 'code', codeLanguage: 'javascript' });
      updateConfigBarUI();
      restartTest();
    }
  });

  commands.push({
    label: 'quick exam 35 wpm',
    category: 'mode',
    action: () => {
      window.Settings.update({ mode: 'exam', examOption: 5, examTarget: 35 });
      updateConfigBarUI();
      restartTest();
    }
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
          } else if (modal.id === 'themePickerModal') {
            closeThemePicker();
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

/* ============================================================
   LEVELS, XP & ACHIEVEMENT BADGES
   ============================================================ */
function renderGamificationStats() {
  const xpPanel = document.getElementById('statsXpPanel');
  const xpTotal = document.getElementById('xpTotalInline');
  const badgeGrid = document.getElementById('achievementGrid');
  const badgeCount = document.getElementById('achievementsCount');
  if (!window.Gamification) return;

  let profile;
  try {
    profile = window.Gamification.getProfile();
  } catch (e) { return; }
  if (!profile) return;

  const level = profile.level;
  const levels = window.Gamification.LEVELS || [];
  if (xpTotal) xpTotal.textContent = `${profile.xp.toLocaleString()} XP`;

  if (xpPanel) {
    xpPanel.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'xp-panel';
    box.style.setProperty('--lvl-color', level.color || 'var(--main-color)');

    const top = document.createElement('div');
    top.className = 'xp-panel-top';

    const badge = document.createElement('div');
    badge.className = 'xp-level-badge';
    badge.innerHTML = `<span class="xp-level-icon" aria-hidden="true">${level.icon}</span>`;

    const copy = document.createElement('div');
    copy.className = 'xp-level-copy';
    const eyebrow = document.createElement('span');
    eyebrow.className = 'xp-eyebrow';
    eyebrow.textContent = `Level ${level.level} · ${level.title}`;
    const numbers = document.createElement('span');
    numbers.className = 'xp-numbers';
    numbers.textContent = level.isMaxLevel
      ? `${profile.xp.toLocaleString()} XP · Max level reached`
      : `${level.xpIntoLevel.toLocaleString()} / ${level.xpForNext.toLocaleString()} XP to next level`;
    copy.appendChild(eyebrow);
    copy.appendChild(numbers);
    top.appendChild(badge);
    top.appendChild(copy);

    const nextPill = document.createElement('span');
    nextPill.className = 'xp-next-pill';
    nextPill.textContent = level.isMaxLevel
      ? '👑 Grandmaster'
      : `${level.xpToNext.toLocaleString()} XP → ${level.nextTitle}`;
    top.appendChild(nextPill);
    box.appendChild(top);

    const track = document.createElement('div');
    track.className = 'xp-progress-track';
    const fill = document.createElement('div');
    fill.className = 'xp-progress-fill';
    fill.style.width = `${Math.max(2, level.progress)}%`;
    track.appendChild(fill);
    box.appendChild(track);

    const tierRow = document.createElement('div');
    tierRow.className = 'xp-tier-row';
    levels.forEach((lvl, idx) => {
      const step = document.createElement('span');
      step.className = `xp-tier${idx <= level.level - 1 ? ' reached' : ''}${idx === level.level - 1 ? ' current' : ''}`;
      step.title = `${lvl.name} · ${lvl.xp.toLocaleString()} XP`;
      step.innerHTML = `<span class="xp-tier-icon" aria-hidden="true">${lvl.icon}</span><span class="xp-tier-name">${lvl.name}</span><span class="xp-tier-xp">${lvl.xp.toLocaleString()}</span>`;
      tierRow.appendChild(step);
    });
    box.appendChild(tierRow);
    xpPanel.appendChild(box);
  }

  if (badgeCount) {
    badgeCount.textContent = `${profile.unlockedCount} / ${profile.totalBadges} unlocked`;
  }

  if (badgeGrid) {
    badgeGrid.innerHTML = '';
    (profile.badges || []).forEach((badge, index) => {
      const card = document.createElement('div');
      card.className = `badge-card${badge.unlocked ? ' unlocked' : ' locked'}`;
      card.style.setProperty('--badge-c1', badge.colors ? badge.colors[0] : 'var(--main-color)');
      card.style.setProperty('--badge-c2', badge.colors ? badge.colors[1] : 'var(--accent-2)');
      card.style.setProperty('--badge-delay', `${Math.min(index * 35, 400)}ms`);
      card.tabIndex = 0;
      card.setAttribute('aria-label', `${badge.name} — ${badge.unlocked ? 'unlocked' : 'locked'}: ${badge.description}`);

      const iconWrap = document.createElement('div');
      iconWrap.className = 'badge-icon-wrap';
      iconWrap.innerHTML = `<span class="badge-icon" aria-hidden="true">${badge.icon}</span>`;

      const body = document.createElement('div');
      body.className = 'badge-body';
      const name = document.createElement('div');
      name.className = 'badge-name';
      name.textContent = badge.name;
      const desc = document.createElement('div');
      desc.className = 'badge-desc';
      desc.textContent = badge.description;

      const prog = document.createElement('div');
      prog.className = 'badge-progress';
      const track = document.createElement('div');
      track.className = 'badge-progress-track';
      const fill = document.createElement('div');
      fill.className = 'badge-progress-fill';
      fill.style.width = `${badge.unlocked ? 100 : badge.progress.percent}%`;
      track.appendChild(fill);
      const label = document.createElement('span');
      label.className = 'badge-progress-text';
      label.textContent = badge.unlocked
        ? '✓ unlocked'
        : `${badge.progress.current} / ${badge.progress.target} ${badge.progress.unit}`;
      prog.appendChild(track);
      prog.appendChild(label);

      body.appendChild(name);
      body.appendChild(desc);
      body.appendChild(prog);

      const status = document.createElement('span');
      status.className = 'badge-status';
      status.textContent = badge.unlocked ? 'UNLOCKED' : 'LOCKED';
      status.setAttribute('aria-hidden', 'true');

      card.appendChild(iconWrap);
      card.appendChild(body);
      card.appendChild(status);
      badgeGrid.appendChild(card);
    });
  }
}

function renderStatsView() {
  const overviewEl = document.getElementById('statsOverview');
  const pbEl = document.getElementById('pbGrid');
  const historyEl = document.getElementById('statsHistory');
  const mistypeEl = document.getElementById('mistypeGrid');
  if (!overviewEl || !pbEl || !historyEl || !mistypeEl) return;

  const summary = window.Statistics.getSummaryStats();
  const history = window.Statistics.getHistory();

  renderGamificationStats();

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
    examTargetControl: 'examTarget',
    wordPackControl: 'wordPack',
    quoteTopicControl: 'quoteTopic',
    difficultyControl: 'difficulty'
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
      if ((key === 'wordPack' || key === 'difficulty') && currentView === 'test') {
        restartTest();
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
  syncSegmented('wordPackControl', settings.wordPack || 'everyday');
  syncSegmented('quoteTopicControl', settings.quoteTopic || 'all');
  syncSegmented('difficultyControl', settings.difficulty || 'normal');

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
