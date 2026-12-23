/**
 * Typing Engine
 * Character-by-character validation, smooth caret, auto-scrolling 3-line
 * word viewport, timers, live stats, and mobile keyboard input handling.
 */

class TypingEngine {
  constructor(options = {}) {
    this.wordsWrapper = options.wordsWrapper || document.getElementById('wordsWrapper');
    this.caret = options.caret || document.getElementById('caret');
    this.hiddenInput = options.hiddenInput || document.getElementById('hiddenInput');
    this.typingBox = options.typingBox || document.getElementById('typingBox');
    this.timerEl = options.timerEl || document.getElementById('hudTimer');
    this.liveWpmEl = options.liveWpmEl || document.getElementById('liveWpm');
    this.liveAccEl = options.liveAccEl || document.getElementById('liveAcc');
    this.capsLockWarning = options.capsLockWarning || document.getElementById('capsLockWarning');
    this.unfocusedOverlay = options.unfocusedOverlay || document.getElementById('unfocusedOverlay');
    this.ghostCaret = options.ghostCaret || document.getElementById('ghostCaret');
    this.onNextKey = options.onNextKey || null;
    this.onComplete = options.onComplete || (() => {});
    this.onCombo = options.onCombo || null;
    this.onWordError = options.onWordError || null;

    // Word state
    this.words = [];
    this.typedWords = [];
    this.submitted = [];
    this.wordMissed = [];
    this.wordHadError = [];
    this.spaceCorrected = [];

    // Code mode state
    this.isCodeMode = false;
    this.codeLines = [];
    this.typedCodeLines = [];
    this.submittedLines = [];
    this.autoIndentLen = [];
    this.autoIndentApplied = [];
    this.currentLineIdx = 0;
    this.currentCharIdx = 0;
    this.codeScrollX = 0;
    this.codeLanguage = 'javascript';

    this.currentWordIdx = 0;
    this.currentLetterIdx = 0;

    // Test lifecycle
    this.isActive = false;
    this.isFinished = false;
    this.startTime = null;
    this.timerInterval = null;
    this.caretTypingTimeout = null;
    this.tabTimeout = null;

    // Configuration
    this.mode = 'time';
    this.timeLimit = 30;
    this.wordLimit = 50;
    this.quoteOption = 'medium';
    this.customOption = null;
    this.quoteAuthor = null;
    this.examCategory = 'ssc';
    this.examOption = 5;
    this.examTarget = 35;
    this.examPassageTitle = '';
    this.examBenchmark35 = '';
    this.examBenchmark40 = '';
    this.customChapterIndex = null;
    this.customChapterCount = 0;

    // Combo streak (consecutive error-free words / code lines)
    this.combo = 0;
    this.maxCombo = 0;

    // Live metrics
    this.timeRemaining = 30;
    this.elapsedSeconds = 0;
    this.lastRecordedSecond = 0;
    this.scrollOffset = 0;
    this.tabPressed = false;
    this.suppressInputUntil = 0;
    this.lastKeyTime = 0;

    // Ghost pacer
    this.ghostActive = false;
    this.ghostTargetWpm = 0;

    this.correctChars = 0;
    this.totalErrors = 0;     // Historical incorrect keypresses (never reduced)
    this.extraChars = 0;
    this.missedChars = 0;
    this.totalKeyStrokes = 0;
    this.secondErrors = 0;
    this.wpmHistory = [];

    // Audio
    this.audioCtx = null;

    this.bindEvents();
  }

  /* ============================================================
     AUDIO
     ============================================================ */
  initAudio() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        try {
          this.audioCtx = new AudioContextClass();
        } catch (e) {
          this.audioCtx = null;
        }
      }
    }
  }

  playSound(type = 'click') {
    const settings = window.Settings ? window.Settings.get() : {};
    if (settings.sound === false || settings.soundOnClick === 'off') return;

    try {
      this.initAudio();
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      const now = this.audioCtx.currentTime;
      const vol = typeof settings.soundVolume === 'number' ? settings.soundVolume : 0.08;

      if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        gain.gain.setValueAtTime(Math.max(vol * 1.1, 0.005), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(720, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
        gain.gain.setValueAtTime(Math.max(vol, 0.004), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
        osc.start(now);
        osc.stop(now + 0.032);
      }
    } catch (e) {
      // Audio is purely optional.
    }
  }

  /* ============================================================
     EVENTS
     ============================================================ */
  bindEvents() {
    if (this.typingBox) {
      this.typingBox.addEventListener('click', () => this.focusInput());
    }

    if (this.unfocusedOverlay) {
      this.unfocusedOverlay.addEventListener('click', (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        this.focusInput();
      });
    }

    if (this.hiddenInput) {
      this.hiddenInput.addEventListener('input', (e) => this.handleInput(e));
      this.hiddenInput.addEventListener('focus', () => this.hideOverlay());
      this.hiddenInput.addEventListener('blur', () => {
        if (!this.isFinished && !this.isModalOpen()) this.showOverlay();
      });
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', (e) => this.handleKeyDown(e));
      window.addEventListener('keyup', (e) => this.handleKeyUp(e));
      window.addEventListener('resize', () => {
        if (!this.wordsWrapper || this.currentWordIdx >= this.words.length) return;
        const active = this.getWordEl(this.currentWordIdx);
        if (active) this.scrollWordIntoView(active);
        this.updateCaretPosition();
      });
    }
  }

  isModalOpen() {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return false;
    return !!document.querySelector('.modal-backdrop.open');
  }

  isTouchDevice() {
    try {
      if (typeof window.matchMedia === 'function') {
        return window.matchMedia('(pointer: coarse)').matches;
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  showOverlay() {
    if (this.unfocusedOverlay) this.unfocusedOverlay.hidden = false;
  }

  hideOverlay() {
    if (this.unfocusedOverlay) this.unfocusedOverlay.hidden = true;
  }

  focusInput() {
    if (!this.hiddenInput || this.isFinished) return;
    try {
      this.hiddenInput.focus({ preventScroll: true });
    } catch (e) {
      try { this.hiddenInput.focus(); } catch (err) { /* ignore */ }
    }
    this.hideOverlay();
  }

  blurInput() {
    if (this.hiddenInput && typeof this.hiddenInput.blur === 'function') {
      this.hiddenInput.blur();
    }
  }

  /* ============================================================
     LIFECYCLE
     ============================================================ */
  start(wordsList, options = {}) {
    const settings = window.Settings ? window.Settings.get() : {};
    this.mode = options.mode || settings.mode || 'time';
    this.isCodeMode = this.mode === 'code';
    if (this.typingBox) this.typingBox.classList.toggle('code-mode', this.isCodeMode);
    if (this.isCodeMode) {
      this.codeLines = Array.isArray(options.codeLines)
        ? options.codeLines.slice()
        : (Array.isArray(wordsList) ? wordsList.slice() : []);
      this.codeLanguage = options.codeLanguage || settings.codeLanguage || 'javascript';
      this.words = this.codeLines;
      this.timeLimit = Number(options.timeOption) || Number(settings.timeOption) || 30;
    } else {
      this.words = Array.isArray(wordsList) ? [...wordsList] : [];
      this.codeLines = [];
      this.codeLanguage = 'javascript';
      if (this.mode === 'exam') {
        this.examCategory = options.examCategory || settings.examCategory || 'ssc';
        this.examOption = Number(options.examOption) || Number(settings.examOption) || 5;
        this.timeLimit = Number(options.timeOption) || this.examOption * 60;
      } else {
        this.timeLimit = Number(options.timeOption) || Number(settings.timeOption) || 30;
      }
    }
    this.examTarget = Number(options.examTarget) || Number(settings.examTarget) || 35;
    this.wordLimit = Number(options.wordOption) || Number(settings.wordOption) || this.words.length || 50;
    this.quoteOption = options.quoteOption || settings.quoteOption || 'medium';
    this.customOption = options.customOption !== undefined ? options.customOption : null;
    this.quoteAuthor = options.quoteAuthor || null;
    this.customChapterIndex = options.customChapterIndex !== undefined ? options.customChapterIndex : null;
    this.customChapterCount = Number(options.customChapterCount) || 0;

    this.reset();

    this.examPassageTitle = options.examPassageTitle || '';
    this.examBenchmark35 = options.examBenchmark35 || '';
    this.examBenchmark40 = options.examBenchmark40 || '';

    this.timeRemaining = this.timeLimit;
    if (this.isCodeMode) {
      this.renderCode();
    } else {
      this.renderWords();
    }
    this.updateHud();
    this.updateLiveStats();
    this.setupGhostPacer();

    if (this.isTouchDevice()) {
      this.showOverlay();
    }

    // Position the caret once layout is available
    setTimeout(() => {
      if (this.isCodeMode) {
        if (this.currentLineIdx < this.codeLines.length) {
          this.scrollCodeIntoView();
          this.updateCodeCaretPosition();
        }
      } else if (this.currentWordIdx < this.words.length) {
        const active = this.getWordEl(this.currentWordIdx);
        if (active) this.scrollWordIntoView(active);
        this.updateCaretPosition();
      }
      this.updateGhostCaret();
      if (!this.isTouchDevice()) this.focusInput();
    }, 25);
  }

  reset() {
    this.clearTimers();
    if (this.caretTypingTimeout) {
      clearTimeout(this.caretTypingTimeout);
      this.caretTypingTimeout = null;
    }
    if (this.tabTimeout) {
      clearTimeout(this.tabTimeout);
      this.tabTimeout = null;
    }

    this.isActive = false;
    this.isFinished = false;
    this.startTime = null;
    this.elapsedSeconds = 0;
    this.lastRecordedSecond = 0;
    this.currentWordIdx = 0;
    this.currentLetterIdx = 0;
    this.lastKeyTime = 0;

    this.correctChars = 0;
    this.totalErrors = 0;
    this.extraChars = 0;
    this.missedChars = 0;
    this.totalKeyStrokes = 0;
    this.secondErrors = 0;
    this.wpmHistory = [];
    this.scrollOffset = 0;
    this.tabPressed = false;
    this.suppressInputUntil = 0;
    this.timeRemaining = this.timeLimit || 30;

    this.typedWords = this.words.map(() => '');
    this.submitted = this.words.map(() => false);
    this.wordMissed = this.words.map(() => 0);
    this.wordHadError = this.words.map(() => false);
    this.spaceCorrected = this.words.map(() => false);

    // Code mode reset
    this.currentLineIdx = 0;
    this.currentCharIdx = 0;
    this.codeScrollX = 0;
    if (this.isCodeMode) {
      this.codeLines = this.codeLines.map(line => String(line || ''));
      this.typedCodeLines = this.codeLines.map(() => '');
      this.submittedLines = this.codeLines.map(() => false);
      this.autoIndentLen = this.codeLines.map(line => {
        const match = line.match(/^\s*/);
        return match ? match[0].length : 0;
      });
      this.autoIndentApplied = this.codeLines.map((line, index) => index === 0);
    } else {
      this.typedCodeLines = [];
      this.submittedLines = [];
      this.autoIndentLen = [];
      this.autoIndentApplied = [];
    }

    this.ghostActive = false;
    this.ghostTargetWpm = 0;
    if (this.ghostCaret) this.ghostCaret.hidden = true;
    if (this.wordsWrapper) {
      this.wordsWrapper.style.transform = 'translateY(0px)';
    }
    if (this.hiddenInput) this.hiddenInput.value = '';
    if (this.liveWpmEl) this.liveWpmEl.textContent = '0';
    if (this.liveAccEl) this.liveAccEl.textContent = '100%';
    if (this.caret) this.caret.classList.remove('typing');
    if (document.body) document.body.classList.remove('focus-mode');
    this.hideOverlay();
    if (this.capsLockWarning) this.capsLockWarning.hidden = true;
    this.combo = 0;
    this.maxCombo = 0;
    this.examPassageTitle = '';
    this.examBenchmark35 = '';
    this.examBenchmark40 = '';
    this.notifyCombo();
    this.notifyNextKey(null);
  }

  clearTimers() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  stopTimers() {
    this.clearTimers();
    this.isActive = false;
    if (document.body) document.body.classList.remove('focus-mode');
  }

  /* ============================================================
     RENDERING
     ============================================================ */
  getWordEl(index) {
    if (!this.wordsWrapper) return null;
    const el = this.wordsWrapper.children[index];
    return el && el.classList && el.classList.contains('word') ? el : null;
  }

  renderWords() {
    if (!this.wordsWrapper) return;
    this.wordsWrapper.innerHTML = '';

    const frag = document.createDocumentFragment();
    this.words.forEach((word, index) => {
      frag.appendChild(this.buildWordElement(index));
    });
    this.wordsWrapper.appendChild(frag);

    if (this.caret && this.caret.parentNode !== this.wordsWrapper) {
      // Caret lives in the typing box; keep it out of the word list.
    }
  }

  buildWordElement(index) {
    const wordEl = document.createElement('div');
    wordEl.className = 'word';
    wordEl.dataset.wordIndex = index;
    const original = this.words[index] || '';
    for (let i = 0; i < original.length; i++) {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = original[i];
      wordEl.appendChild(span);
    }
    if (index === this.currentWordIdx) wordEl.classList.add('active');
    return wordEl;
  }

  renderWord(index) {
    const wordEl = this.getWordEl(index);
    if (!wordEl) return;

    const original = this.words[index] || '';
    const typed = this.typedWords[index] || '';
    const total = Math.max(original.length, typed.length);
    let hasError = false;

    wordEl.innerHTML = '';

    for (let i = 0; i < total; i++) {
      const span = document.createElement('span');
      let cls = 'letter';

      if (i < original.length) {
        span.textContent = original[i];
        if (i < typed.length) {
          if (typed[i] === original[i]) {
            cls += ' correct';
          } else {
            cls += ' incorrect';
            hasError = true;
          }
        } else if (this.submitted[index]) {
          cls += ' missed';
          hasError = true;
        }
      } else {
        span.textContent = typed[i] || '';
        cls += ' extra';
        hasError = true;
      }

      span.className = cls;
      wordEl.appendChild(span);
    }

    if (this.submitted[index] && typed.length < original.length) hasError = true;

    let wordClass = 'word';
    if (index === this.currentWordIdx) wordClass += ' active';
    if (hasError) wordClass += ' error-word';
    wordEl.className = wordClass;
  }

  appendMoreWords() {
    if (!window.WordGenerator) return;
    const settings = window.Settings ? window.Settings.get() : {};
    const more = window.WordGenerator.generate({
      mode: 'words',
      wordOption: 30,
      punctuation: settings.punctuation,
      numbers: settings.numbers,
      difficulty: settings.difficulty
    });

    if (!Array.isArray(more) || more.length === 0 || !this.wordsWrapper) return;

    const frag = document.createDocumentFragment();
    more.forEach((wordText) => {
      const wordIdx = this.words.length;
      this.words.push(wordText);
      this.typedWords.push('');
      this.submitted.push(false);
      this.wordMissed.push(0);
      this.wordHadError.push(false);
      this.spaceCorrected.push(false);
      frag.appendChild(this.buildWordElement(wordIdx));
    });
    this.wordsWrapper.appendChild(frag);
  }

  /* ============================================================
     COMBO STREAK + ERROR FEEDBACK
     ============================================================ */
  comboTier(combo = this.combo) {
    if (combo >= 100) return 100;
    if (combo >= 50) return 50;
    if (combo >= 25) return 25;
    if (combo >= 10) return 10;
    return 0;
  }

  notifyCombo() {
    const detail = {
      combo: this.combo,
      maxCombo: this.maxCombo,
      tier: this.comboTier()
    };
    if (typeof this.onCombo === 'function') {
      try { this.onCombo(detail); } catch (e) { /* ignore */ }
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' &&
        typeof CustomEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('typing-combo', { detail }));
      } catch (e) { /* ignore */ }
    }
  }

  incrementCombo() {
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.notifyCombo();
  }

  resetCombo() {
    if (this.combo === 0) return;
    this.combo = 0;
    this.notifyCombo();
  }

  triggerWordError(index, isCode = false) {
    let el = null;
    try {
      el = isCode ? this.getCodeLineEl(index) : this.getWordEl(index);
    } catch (e) { el = null; }
    if (el) {
      el.classList.remove('shake');
      // Restart the shake animation even if the word was already shaking.
      void el.offsetWidth;
      el.classList.add('shake');
      setTimeout(() => {
        if (el && el.classList) el.classList.remove('shake');
      }, 420);
    }
    if (typeof this.onWordError === 'function') {
      try { this.onWordError({ index, isCode }); } catch (e) { /* ignore */ }
    }
  }

  /* ============================================================
     KEYBOARD INPUT
     ============================================================ */
  handleKeyDown(e) {
    if (!e || typeof e.key !== 'string') return;

    if (this.capsLockWarning && typeof e.getModifierState === 'function') {
      try {
        this.capsLockWarning.hidden = !e.getModifierState('CapsLock');
      } catch (err) { /* ignore */ }
    }

    // Only capture typing keys while the test view is the active screen
    const testView = document.getElementById('view-test');
    if (testView && testView.hidden) return;

    // Modals own the keyboard while open
    if (this.isModalOpen()) return;

    // Ignore typing in other form controls
    const target = e.target;
    if (target && target !== this.hiddenInput &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' ||
         target.tagName === 'SELECT' || target.isContentEditable)) {
      return;
    }

    // Code mode: Tab indents, Enter inserts newline with smart auto-indent
    if (this.isCodeMode) {
      if (e.key === 'Tab') {
        if (this.isActive) {
          if (e.preventDefault) e.preventDefault();
          this.suppressInputUntil = Date.now() + 80;
          this.handleCodeTab();
          return;
        }
        // inactive: allow Tab + Enter restart shortcut below
      } else if (e.key === 'Enter') {
        if (this.isActive) {
          if (e.preventDefault) e.preventDefault();
          this.suppressInputUntil = Date.now() + 80;
          this.handleCodeEnter();
          return;
        }
        // inactive: allow Tab + Enter restart / finished Enter handler below
      } else if (e.key === 'Backspace') {
        if (e.preventDefault) e.preventDefault();
        this.suppressInputUntil = Date.now() + 80;
        if (this.isFinished) return;
        if (e.ctrlKey || e.metaKey || e.altKey) {
          this.handleCodeCtrlBackspace();
          return;
        }
        const settings = window.Settings ? window.Settings.get() : {};
        if (settings.confidenceMode) return;
        this.handleCodeBackspace();
        return;
      } else if (e.key === 'Escape') {
        return;
      } else if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      } else if (this.isFinished) {
        return;
      } else if (e.key.length === 1) {
        if (e.preventDefault) e.preventDefault();
        this.suppressInputUntil = Date.now() + 80;
        this.hideOverlay();
        if (!this.isActive) this.startTimers();
        this.processCodeChar(e.key);
        return;
      } else {
        return;
      }
    }

    // Tab + Enter restarts
    if (e.key === 'Tab') {
      if (e.preventDefault) e.preventDefault();
      this.tabPressed = true;
      if (this.tabTimeout) clearTimeout(this.tabTimeout);
      this.tabTimeout = setTimeout(() => { this.tabPressed = false; }, 600);
      return;
    }

    if (e.key === 'Enter') {
      if (this.tabPressed) {
        if (e.preventDefault) e.preventDefault();
        this.tabPressed = false;
        if (window.restartTest) window.restartTest();
        return;
      }
      if (this.isFinished) {
        if (e.preventDefault) e.preventDefault();
        if (window.restartTest) window.restartTest();
        return;
      }
      return;
    }

    // Escape is handled globally by app.js (command line)
    if (e.key === 'Escape') return;

    // Ctrl/Cmd/Alt + Backspace deletes a whole word
    if (e.key === 'Backspace' && (e.ctrlKey || e.metaKey || e.altKey)) {
      if (e.preventDefault) e.preventDefault();
      if (this.isFinished) return;
      if (this.mode === 'exam' && this.isStrictExamLocked()) return;
      this.suppressInputUntil = Date.now() + 80;
      this.handleCtrlBackspace();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (this.isFinished) return;

    if (e.key === 'Backspace') {
      if (e.preventDefault) e.preventDefault();
      this.suppressInputUntil = Date.now() + 80;
      if (this.mode === 'exam' && this.isStrictExamLocked()) return;
      const settings = window.Settings ? window.Settings.get() : {};
      if (settings.confidenceMode) return;
      this.handleBackspace();
      return;
    }

    if (e.key === ' ') {
      if (e.preventDefault) e.preventDefault();
      this.suppressInputUntil = Date.now() + 80;
      if (this.currentLetterIdx === 0 && this.currentWordIdx === 0 && !this.isActive) return;
      if (!this.isActive) this.startTimers();
      this.handleSpace();
      return;
    }

    if (e.key.length === 1) {
      if (e.preventDefault) e.preventDefault();
      this.suppressInputUntil = Date.now() + 80;
      if (!this.isActive && !this.isFinished) this.startTimers();
      this.processCharInput(e.key);
    }
  }

  handleKeyUp(e) {
    if (e && e.key === 'Tab' && this.tabTimeout) {
      this.tabTimeout = setTimeout(() => { this.tabPressed = false; }, 400);
    }
    if (this.capsLockWarning && e && typeof e.getModifierState === 'function') {
      try {
        this.capsLockWarning.hidden = !e.getModifierState('CapsLock');
      } catch (err) { /* ignore */ }
    }
  }

  handleInput(e) {
    if (!this.hiddenInput) return;

    if (Date.now() < this.suppressInputUntil) {
      this.hiddenInput.value = '';
      return;
    }
    const testView = document.getElementById('view-test');
    if (testView && testView.hidden) {
      this.hiddenInput.value = '';
      return;
    }
    if (this.isFinished || this.isModalOpen()) {
      this.hiddenInput.value = '';
      return;
    }

    const inputType = (e && e.inputType) || '';
    const settings = window.Settings ? window.Settings.get() : {};

    if (this.isCodeMode) {
      if (inputType === 'deleteWordBackward') {
        this.handleCodeCtrlBackspace();
        this.hiddenInput.value = '';
        return;
      }
      if (inputType === 'deleteContentBackward' || inputType === 'deleteContentForward') {
        if (!settings.confidenceMode) this.handleCodeBackspace();
        this.hiddenInput.value = '';
        return;
      }

      const codeData = (e && e.data) || this.hiddenInput.value;
      this.hiddenInput.value = '';
      if (!codeData) return;
      this.hideOverlay();
      if (!this.isActive && codeData.replace(/\s/g, '').length > 0) this.startTimers();
      for (let i = 0; i < codeData.length; i++) {
        if (this.isFinished) break;
        const ch = codeData[i];
        if (ch === '\n' || ch === '\r') this.handleCodeEnter();
        else if (ch === '\t') this.handleCodeTab();
        else this.processCodeChar(ch);
      }
      return;
    }

    if (inputType === 'deleteWordBackward') {
      if (!(this.mode === 'exam' && this.isStrictExamLocked()) && !settings.confidenceMode) {
        this.handleCtrlBackspace();
      }
      this.hiddenInput.value = '';
      return;
    }
    if (inputType === 'deleteContentBackward' || inputType === 'deleteContentForward') {
      if (!(this.mode === 'exam' && this.isStrictExamLocked()) && !settings.confidenceMode) {
        this.handleBackspace();
      }
      this.hiddenInput.value = '';
      return;
    }

    const data = (e && e.data) || this.hiddenInput.value;
    this.hiddenInput.value = '';
    if (!data) return;

    this.hideOverlay();
    if (!this.isActive) {
      if (data.replace(/\s/g, '').length > 0) this.startTimers();
      else if (this.currentLetterIdx === 0 && this.currentWordIdx === 0) return;
    }

    for (let i = 0; i < data.length; i++) {
      if (this.isFinished) break;
      const ch = data[i];
      if (ch === ' ') this.handleSpace();
      else this.processCharInput(ch);
    }
  }

  /* ============================================================
     TYPING LOGIC
     ============================================================ */
  startTimers() {
    if (this.isActive || this.isFinished) return;
    this.isActive = true;
    this.startTime = Date.now();
    this.lastRecordedSecond = 0;

    const settings = window.Settings ? window.Settings.get() : {};
    if (settings.focusMode && document.body) {
      document.body.classList.add('focus-mode');
    }

    this.timerInterval = setInterval(() => this.tick(), 100);
  }

  tick() {
    if (!this.isActive || this.isFinished || !this.startTime) return;

    const elapsed = Math.max((Date.now() - this.startTime) / 1000, 0);
    this.elapsedSeconds = elapsed;
    const whole = Math.floor(elapsed);

    if (whole > this.lastRecordedSecond) {
      this.lastRecordedSecond = whole;
      this.wpmHistory.push({
        second: whole,
        wpm: this.calculateNetWpm(),
        rawWpm: this.calculateRawWpm(),
        errors: this.secondErrors
      });
      this.secondErrors = 0;
    }

    if (this.mode === 'time' || this.mode === 'exam') {
      this.timeRemaining = Math.max(0, this.timeLimit - elapsed);
      if (this.timeRemaining <= 0.0001) {
        this.timeRemaining = 0;
        this.updateHud();
        this.finish();
        return;
      }
    }

    this.updateHud();
    this.updateLiveStats();
    this.updateGhostCaret();
  }

  getKeyLatency() {
    const now = Date.now();
    const latency = this.lastKeyTime
      ? Math.max(30, Math.min(3000, now - this.lastKeyTime))
      : 220;
    this.lastKeyTime = now;
    return latency;
  }

  recordKeyMetric(char, isCorrect, latency) {
    if (!window.Statistics || typeof window.Statistics.recordKeyStat !== 'function') return;
    window.Statistics.recordKeyStat(char, isCorrect, latency);
  }

  recordBigramMetric(original, index, typedChar, latency) {
    if (!window.Statistics || typeof window.Statistics.recordBigramStat !== 'function') return;
    const word = String(original || '').toLowerCase();
    if (!/^[a-z]+$/.test(word) || index <= 0) return;
    const expectedChar = word[index];
    if (!expectedChar) return;
    const isCorrect = String(typedChar || '').toLowerCase() === expectedChar;
    const prev = word[index - 1];
    if (prev) window.Statistics.recordBigramStat(prev + expectedChar, isCorrect, latency);
    if (index > 1) {
      const prev2 = word[index - 2];
      if (prev2) window.Statistics.recordBigramStat(prev2 + prev + expectedChar, isCorrect, latency);
    }
  }

  processCharInput(char) {
    if (this.isFinished) return;
    if (this.currentWordIdx >= this.words.length) return;

    const original = this.words[this.currentWordIdx];
    const index = this.typedWords[this.currentWordIdx].length;
    const settings = window.Settings ? window.Settings.get() : {};

    if (settings.stopOnError === 'letter') {
      const expected = original[index];
      if (!expected || char !== expected) {
        this.playSound('error');
        return;
      }
    }

    this.totalKeyStrokes++;
    const latency = this.getKeyLatency();
    let charError = false;

    if (index < original.length) {
      const expected = original[index];
      const isCorrect = char === expected;
      this.recordKeyMetric(expected, isCorrect, latency);
      this.recordBigramMetric(original, index, char, latency);
      if (isCorrect) {
        this.correctChars++;
        this.playSound('click');
      } else {
        this.totalErrors++;
        this.secondErrors++;
        charError = true;
        this.playSound('error');
        if (window.Statistics && window.Statistics.recordMistype) {
          window.Statistics.recordMistype(expected);
        }
      }
    } else {
      this.extraChars++;
      this.secondErrors++;
      charError = true;
      this.recordKeyMetric(char, false, latency);
      this.playSound('error');
    }

    this.typedWords[this.currentWordIdx] += char;
    this.currentLetterIdx = this.typedWords[this.currentWordIdx].length;
    if (charError) this.wordHadError[this.currentWordIdx] = true;

    this.renderWord(this.currentWordIdx);
    if (charError) {
      this.resetCombo();
      this.triggerWordError(this.currentWordIdx);
    }
    this.updateCaretPosition();
    const wordEl = this.getWordEl(this.currentWordIdx);
    if (wordEl) this.scrollWordIntoView(wordEl);

    if ((this.mode === 'time' || this.mode === 'exam') && this.currentWordIdx >= this.words.length - 12) {
      this.appendMoreWords();
    }

    this.updateHud();
    this.updateLiveStats();

    // Non-timed modes end as soon as the final word's last letter is typed
    if (this.mode !== 'time' && this.mode !== 'exam' &&
        this.currentWordIdx === this.words.length - 1 &&
        this.currentLetterIdx >= original.length) {
      if (this.typedWords[this.currentWordIdx] === original && !this.wordHadError[this.currentWordIdx]) {
        this.incrementCombo();
      }
      this.finish();
    }
  }

  handleSpace() {
    if (this.isFinished) return;
    const wordEl = this.getWordEl(this.currentWordIdx);
    if (!wordEl) return;

    // Ignore leading or empty spaces
    if (this.currentLetterIdx === 0) return;

    const original = this.words[this.currentWordIdx];
    const typed = this.typedWords[this.currentWordIdx];
    const settings = window.Settings ? window.Settings.get() : {};

    if (settings.stopOnError === 'word' && typed !== original) {
      this.playSound('error');
      return;
    }

    const hasError = typed !== original;
    const wordHadError = !!this.wordHadError[this.currentWordIdx];
    const missing = Math.max(0, original.length - typed.length);
    const latency = this.getKeyLatency();
    this.recordKeyMetric(' ', true, latency);

    if (hasError) {
      if (missing > 0) {
        this.wordMissed[this.currentWordIdx] = missing;
        this.missedChars += missing;
      }
      this.playSound('error');
    } else {
      this.spaceCorrected[this.currentWordIdx] = true;
      this.correctChars++;
      this.playSound('click');
    }

    this.totalKeyStrokes++;
    this.submitted[this.currentWordIdx] = true;

    const finishedIdx = this.currentWordIdx;
    this.currentWordIdx++;
    this.currentLetterIdx = 0;

    this.renderWord(finishedIdx);
    if (hasError) this.triggerWordError(finishedIdx);

    // Update combo streak: only error-free submitted words extend the combo.
    if (hasError || wordHadError) {
      this.resetCombo();
    } else {
      this.incrementCombo();
    }

    if (this.currentWordIdx >= this.words.length) {
      this.finish();
      return;
    }

    if ((this.mode === 'time' || this.mode === 'exam') && this.currentWordIdx >= this.words.length - 12) {
      this.appendMoreWords();
    }

    this.renderWord(this.currentWordIdx);
    const nextWordEl = this.getWordEl(this.currentWordIdx);
    if (nextWordEl) this.scrollWordIntoView(nextWordEl);
    this.updateCaretPosition();
    this.updateHud();
    this.updateLiveStats();
  }

  isStrictExamLocked() {
    const settings = window.Settings ? window.Settings.get() : {};
    return this.mode === 'exam' && settings.strictExamLock !== false;
  }

  handleBackspace() {
    if (this.isFinished) return;
    if (this.mode === 'exam' && this.isStrictExamLocked()) return;

    if (this.currentLetterIdx > 0) {
      this.removeLastChar();
      this.renderWord(this.currentWordIdx);
      const wordEl = this.getWordEl(this.currentWordIdx);
      if (wordEl) this.scrollWordIntoView(wordEl);
      this.updateCaretPosition();
      this.updateLiveStats();
      return;
    }

    // At the start of a word: optionally move back to the previous word
    if (this.canBackspaceToPrevious()) {
      const oldIdx = this.currentWordIdx;
      const prevIdx = oldIdx - 1;
      this.unsubmitWord(prevIdx);
      this.currentWordIdx = prevIdx;
      this.currentLetterIdx = this.typedWords[prevIdx].length;
      this.renderWord(oldIdx);
      this.renderWord(prevIdx);
      const prevEl = this.getWordEl(prevIdx);
      if (prevEl) this.scrollWordIntoView(prevEl);
      this.updateCaretPosition();
      this.updateHud();
      this.updateLiveStats();
    }
  }

  removeLastChar() {
    const idx = this.currentWordIdx;
    const typed = this.typedWords[idx] || '';
    if (typed.length === 0) return;

    const pos = typed.length - 1;
    const original = this.words[idx] || '';
    const removed = typed[pos];

    if (pos < original.length) {
      if (removed === original[pos]) {
        this.correctChars = Math.max(0, this.correctChars - 1);
      }
    } else {
      this.extraChars = Math.max(0, this.extraChars - 1);
    }

    this.typedWords[idx] = typed.slice(0, -1);
    this.currentLetterIdx = this.typedWords[idx].length;
  }

  handleCtrlBackspace() {
    if (this.isFinished) return;
    if (this.mode === 'exam' && this.isStrictExamLocked()) return;
    const settings = window.Settings ? window.Settings.get() : {};
    if (settings.confidenceMode) return;

    const clearCurrentWord = () => {
      const idx = this.currentWordIdx;
      const typed = this.typedWords[idx] || '';
      const original = this.words[idx] || '';

      for (let i = 0; i < typed.length; i++) {
        if (i < original.length) {
          if (typed[i] === original[i]) {
            this.correctChars = Math.max(0, this.correctChars - 1);
          }
        } else {
          this.extraChars = Math.max(0, this.extraChars - 1);
        }
      }

      this.typedWords[idx] = '';
      this.currentLetterIdx = 0;
      this.renderWord(idx);
    };

    if (this.currentLetterIdx > 0) {
      clearCurrentWord();
      this.updateCaretPosition();
      this.updateLiveStats();
      return;
    }

    if (this.canBackspaceToPrevious()) {
      const oldIdx = this.currentWordIdx;
      const prevIdx = oldIdx - 1;
      this.unsubmitWord(prevIdx);
      this.currentWordIdx = prevIdx;
      this.currentLetterIdx = this.typedWords[prevIdx].length;
      this.renderWord(oldIdx);
      clearCurrentWord();
      const prevEl = this.getWordEl(prevIdx);
      if (prevEl) this.scrollWordIntoView(prevEl);
      this.updateCaretPosition();
      this.updateHud();
      this.updateLiveStats();
    }
  }

  canBackspaceToPrevious() {
    if (this.currentWordIdx <= 0) return false;
    const settings = window.Settings ? window.Settings.get() : {};
    if (settings.freedomMode) return true;
    const prevIdx = this.currentWordIdx - 1;
    return this.submitted[prevIdx] && this.typedWords[prevIdx] !== this.words[prevIdx];
  }

  unsubmitWord(index) {
    if (!this.submitted[index]) return;
    this.submitted[index] = false;

    if (this.wordMissed[index]) {
      this.missedChars = Math.max(0, this.missedChars - this.wordMissed[index]);
      this.wordMissed[index] = 0;
    }
    if (this.spaceCorrected[index]) {
      this.correctChars = Math.max(0, this.correctChars - 1);
      this.spaceCorrected[index] = false;
    }
  }

  /* ============================================================
     CARET & SCROLL
     ============================================================ */
  getLineMetrics() {
    if (!this.wordsWrapper) return { lineStep: 38, lineHeight: 38 };
    const first = this.getWordEl(0);
    if (!first) return { lineStep: 38, lineHeight: 38 };

    let lineStep = 0;
    const firstTop = first.offsetTop;
    for (let i = 1; i < this.words.length; i++) {
      const el = this.getWordEl(i);
      if (!el) continue;
      const diff = el.offsetTop - firstTop;
      if (diff > 4) {
        lineStep = diff;
        break;
      }
    }

    if (!lineStep) {
      try {
        const cs = window.getComputedStyle && window.getComputedStyle(this.wordsWrapper);
        const lh = cs ? parseFloat(cs.lineHeight) : NaN;
        if (!isNaN(lh) && lh > 0) lineStep = lh;
      } catch (e) { /* ignore */ }
    }
    if (!lineStep) lineStep = 38;

    return { lineStep, lineHeight: lineStep, firstTop };
  }

  updateCaretPosition() {
    if (!this.caret || !this.wordsWrapper) return;
    const wordEl = this.getWordEl(this.currentWordIdx);
    if (!wordEl) return;

    const typed = this.typedWords[this.currentWordIdx] || '';
    const children = wordEl.children;
    if (!children || children.length === 0) return;

    let x = wordEl.offsetLeft;
    let y = wordEl.offsetTop;
    let h = wordEl.offsetHeight || 0;

    if (typed.length < children.length) {
      const letter = children[typed.length];
      x = wordEl.offsetLeft + letter.offsetLeft;
      y = wordEl.offsetTop + letter.offsetTop;
      h = letter.offsetHeight || h;
    } else {
      const last = children[children.length - 1];
      x = wordEl.offsetLeft + last.offsetLeft + last.offsetWidth;
      y = wordEl.offsetTop + last.offsetTop;
      h = last.offsetHeight || h;
    }

    if (!h || h <= 0) {
      const metrics = this.getLineMetrics();
      h = metrics.lineHeight || 32;
    }

    const top = y - this.scrollOffset;
    this.caret.style.left = `${Math.round(x)}px`;
    this.caret.style.top = `${Math.round(top + h * 0.1)}px`;
    this.caret.style.height = `${Math.round(h * 0.8)}px`;

    this.caret.classList.add('typing');
    if (this.caretTypingTimeout) clearTimeout(this.caretTypingTimeout);
    this.caretTypingTimeout = setTimeout(() => {
      if (this.caret) this.caret.classList.remove('typing');
    }, 350);
  }

  scrollWordIntoView(wordEl) {
    if (!wordEl || !this.wordsWrapper) return;
    const firstWord = this.getWordEl(0);
    if (!firstWord) return;

    const { lineStep } = this.getLineMetrics();
    const firstTop = firstWord.offsetTop;
    const lineIndex = Math.round((wordEl.offsetTop - firstTop) / lineStep);

    let offset = 0;
    if (lineIndex > 1) offset = (lineIndex - 1) * lineStep;

    this.scrollOffset = offset;
    this.wordsWrapper.style.transform = offset > 0
      ? `translateY(-${Math.round(offset)}px)`
      : 'translateY(0px)';
  }

  /* ============================================================
     CODE MODE RENDERING, INPUT & SCROLL
     ============================================================ */
  getCodeLineEl(index) {
    if (!this.wordsWrapper) return null;
    const el = this.wordsWrapper.children[index];
    return el && el.classList && el.classList.contains('code-line') ? el : null;
  }

  getCodeIndent(index) {
    return this.autoIndentLen[index] || 0;
  }

  getCodeBody(index) {
    const line = this.codeLines[index] || '';
    return line.slice(this.getCodeIndent(index));
  }

  renderCode() {
    if (!this.wordsWrapper) return;
    this.wordsWrapper.style.transform = 'translate(0px, 0px)';
    this.codeScrollX = 0;
    this.wordsWrapper.innerHTML = '';

    const frag = document.createDocumentFragment();
    this.codeLines.forEach((_, index) => {
      const lineEl = document.createElement('div');
      lineEl.className = 'code-line';
      lineEl.dataset.lineIndex = String(index);
      frag.appendChild(lineEl);
    });
    this.wordsWrapper.appendChild(frag);
    this.codeLines.forEach((_, index) => this.renderCodeLine(index));
  }

  renderCodeLine(index) {
    const lineEl = this.getCodeLineEl(index);
    if (!lineEl) return;

    lineEl.innerHTML = '';
    lineEl.className = `code-line${index === this.currentLineIdx ? ' active' : ''}`;

    const original = this.codeLines[index] || '';
    const indentLen = this.getCodeIndent(index);
    const body = original.slice(indentLen);
    const typed = this.typedCodeLines[index] || '';
    const submitted = !!this.submittedLines[index];
    const indentApplied = index <= this.currentLineIdx || !!this.autoIndentApplied[index];
    let hasError = false;

    for (let i = 0; i < indentLen; i++) {
      const span = document.createElement('span');
      span.className = `letter code-char auto${indentApplied ? ' correct' : ''}`;
      span.textContent = '\u00A0';
      lineEl.appendChild(span);
    }

    const total = Math.max(body.length, typed.length);
    for (let i = 0; i < total; i++) {
      const span = document.createElement('span');
      let cls = 'letter code-char';

      if (i < body.length) {
        span.textContent = body[i] === ' ' ? '\u00A0' : body[i];
        if (i < typed.length) {
          if (typed[i] === body[i]) {
            cls += ' correct';
          } else {
            cls += ' incorrect';
            hasError = true;
          }
        } else if (submitted) {
          cls += ' missed';
          hasError = true;
        }
      } else {
        span.textContent = (typed[i] || '') === ' ' ? '\u00A0' : (typed[i] || '');
        cls += ' extra';
        hasError = true;
      }

      span.className = cls;
      lineEl.appendChild(span);
    }

    if (submitted && typed.length < body.length) hasError = true;
    if (hasError) lineEl.classList.add('error-line');
  }

  getCodeLineStep() {
    const first = this.getCodeLineEl(0);
    if (first && first.offsetHeight > 0) return first.offsetHeight;
    try {
      const cs = window.getComputedStyle && window.getComputedStyle(this.wordsWrapper);
      const lh = cs ? parseFloat(cs.lineHeight) : NaN;
      if (!isNaN(lh) && lh > 0) return lh;
    } catch (e) { /* ignore */ }
    return 38;
  }

  getCodeCaretPosition() {
    const lineEl = this.getCodeLineEl(this.currentLineIdx);
    if (!lineEl) return null;
    const indentLen = this.getCodeIndent(this.currentLineIdx);
    const typedLen = (this.typedCodeLines[this.currentLineIdx] || '').length;
    const targetIndex = indentLen + typedLen;
    const children = lineEl.children;

    let x = lineEl.offsetLeft;
    let y = lineEl.offsetTop;
    let h = lineEl.offsetHeight || 0;

    if (children && children.length > 0) {
      if (targetIndex < children.length) {
        const ch = children[targetIndex];
        x = lineEl.offsetLeft + ch.offsetLeft;
        y = lineEl.offsetTop + ch.offsetTop;
        h = ch.offsetHeight || h;
      } else {
        const last = children[children.length - 1];
        x = lineEl.offsetLeft + last.offsetLeft + last.offsetWidth;
        y = lineEl.offsetTop + last.offsetTop;
        h = last.offsetHeight || h;
      }
    }
    if (!h || h <= 0) h = this.getCodeLineStep();
    return { x, y, h };
  }

  updateCodeCaretPosition() {
    if (!this.caret || !this.wordsWrapper) return;
    const pos = this.getCodeCaretPosition();
    if (!pos) return;

    this.caret.style.left = `${Math.round(pos.x - this.codeScrollX)}px`;
    this.caret.style.top = `${Math.round(pos.y - this.scrollOffset + pos.h * 0.1)}px`;
    this.caret.style.height = `${Math.round(pos.h * 0.8)}px`;
    this.caret.classList.add('typing');
    if (this.caretTypingTimeout) clearTimeout(this.caretTypingTimeout);
    this.caretTypingTimeout = setTimeout(() => {
      if (this.caret) this.caret.classList.remove('typing');
    }, 350);

    const body = this.getCodeBody(this.currentLineIdx);
    const typed = (this.typedCodeLines[this.currentLineIdx] || '').length;
    this.notifyNextKey(typed < body.length ? body[typed] : '\n');
    this.updateGhostCaret();
  }

  scrollCodeIntoView() {
    if (!this.wordsWrapper) return;
    const lineStep = this.getCodeLineStep();
    const offset = this.currentLineIdx > 1 ? (this.currentLineIdx - 1) * lineStep : 0;
    this.scrollOffset = offset;

    let xTarget = this.codeScrollX || 0;
    try {
      const pos = this.getCodeCaretPosition();
      const viewportW = (this.typingBox && this.typingBox.clientWidth) || 0;
      if (pos && viewportW > 40) {
        if (pos.x - xTarget > viewportW - 26) xTarget = pos.x - viewportW + 26;
        if (pos.x - xTarget < 12) xTarget = Math.max(0, pos.x - 12);
      }
    } catch (e) { /* ignore */ }
    xTarget = Math.max(0, xTarget);
    this.codeScrollX = xTarget;
    this.wordsWrapper.style.transform =
      `translate(${-Math.round(xTarget)}px, ${-Math.round(offset)}px)`;
  }

  handleCodeTab() {
    if (this.isFinished) return;
    const line = this.currentLineIdx;
    if (line >= this.codeLines.length) return;
    const body = this.getCodeBody(line);
    const typed = this.typedCodeLines[line] || '';

    // Tab types expected indentation spaces; if the next column is not
    // whitespace (already auto-indented at line start), it is a safe no-op.
    if (body[typed.length] === ' ') {
      this.processCodeChar(' ');
      if (!this.isFinished && body[typed.length + 1] === ' ') {
        this.processCodeChar(' ');
      }
    }
  }

  handleCodeEnter() {
    if (this.isFinished) return;
    const line = this.currentLineIdx;
    if (line >= this.codeLines.length) return;
    const body = this.getCodeBody(line);
    const typed = this.typedCodeLines[line] || '';
    if (typed.length < body.length) {
      this.playSound('error');
      this.resetCombo();
      this.triggerWordError(line, true);
      return;
    }

    this.submittedLines[line] = true;
    this.autoIndentApplied[line] = true;
    this.playSound('click');
    this.renderCodeLine(line);
    if (typed === body) {
      this.incrementCombo();
    } else {
      this.resetCombo();
      this.triggerWordError(line, true);
    }

    this.currentLineIdx++;
    if (this.currentLineIdx >= this.codeLines.length) {
      this.finish();
      return;
    }

    this.currentCharIdx = 0;
    this.autoIndentApplied[this.currentLineIdx] = true;
    this.renderCodeLine(this.currentLineIdx);
    this.scrollCodeIntoView();
    this.updateCodeCaretPosition();
    this.updateHud();
    this.updateLiveStats();
  }

  handleCodeBackspace() {
    if (this.isFinished) return;
    const line = this.currentLineIdx;
    if (line >= this.codeLines.length) return;
    const typed = this.typedCodeLines[line] || '';
    const body = this.getCodeBody(line);

    if (typed.length > 0) {
      const pos = typed.length - 1;
      const removed = typed[pos];
      if (pos < body.length) {
        if (removed === body[pos]) this.correctChars = Math.max(0, this.correctChars - 1);
      } else {
        this.extraChars = Math.max(0, this.extraChars - 1);
      }
      this.typedCodeLines[line] = typed.slice(0, -1);
      this.currentCharIdx = this.typedCodeLines[line].length;
      this.renderCodeLine(line);
      this.scrollCodeIntoView();
      this.updateCodeCaretPosition();
      this.updateLiveStats();
      return;
    }

    if (line > 0) {
      const prev = line - 1;
      this.submittedLines[prev] = false;
      this.autoIndentApplied[prev] = true;
      this.currentLineIdx = prev;
      this.currentCharIdx = (this.typedCodeLines[prev] || '').length;
      this.renderCodeLine(line);
      this.renderCodeLine(prev);
      this.scrollCodeIntoView();
      this.updateCodeCaretPosition();
      this.updateHud();
      this.updateLiveStats();
    }
  }

  handleCodeCtrlBackspace() {
    if (this.isFinished) return;
    const line = this.currentLineIdx;
    if (line >= this.codeLines.length) return;
    const typed = this.typedCodeLines[line] || '';
    const body = this.getCodeBody(line);

    if (typed.length === 0) {
      this.handleCodeBackspace();
      return;
    }

    for (let i = 0; i < typed.length; i++) {
      if (i < body.length) {
        if (typed[i] === body[i]) this.correctChars = Math.max(0, this.correctChars - 1);
      } else {
        this.extraChars = Math.max(0, this.extraChars - 1);
      }
    }
    this.typedCodeLines[line] = '';
    this.currentCharIdx = 0;
    this.renderCodeLine(line);
    this.scrollCodeIntoView();
    this.updateCodeCaretPosition();
    this.updateLiveStats();
  }

  processCodeChar(char) {
    if (this.isFinished) return;
    const line = this.currentLineIdx;
    if (line >= this.codeLines.length) return;

    const body = this.getCodeBody(line);
    const typed = this.typedCodeLines[line] || '';
    const index = typed.length;
    const settings = window.Settings ? window.Settings.get() : {};

    if (settings.stopOnError === 'letter') {
      const expected = body[index];
      if (!expected || char !== expected) {
        this.playSound('error');
        return;
      }
    }

    this.totalKeyStrokes++;
    const latency = this.getKeyLatency();
    const isCorrect = index < body.length && char === body[index];
    const expected = index < body.length ? body[index] : char;

    this.recordKeyMetric(expected, isCorrect, latency);
    if (index > 0) {
      const expectedPrev = body[index - 1] || '';
      const expectedNow = index < body.length ? body[index] : char;
      const ok = char === expectedNow;
      if (expectedPrev && expectedNow && window.Statistics && window.Statistics.recordBigramStat) {
        window.Statistics.recordBigramStat((expectedPrev + expectedNow).toLowerCase(), ok, latency);
        if (index > 1) {
          const prev2 = body[index - 2] || '';
          if (prev2) {
            window.Statistics.recordBigramStat((prev2 + expectedPrev + expectedNow).toLowerCase(), ok, latency);
          }
        }
      }
    }

    if (index < body.length) {
      if (isCorrect) {
        this.correctChars++;
        this.playSound('click');
      } else {
        this.totalErrors++;
        this.secondErrors++;
        this.playSound('error');
        if (window.Statistics && window.Statistics.recordMistype) {
          window.Statistics.recordMistype(body[index]);
        }
      }
    } else {
      this.extraChars++;
      this.secondErrors++;
      this.playSound('error');
    }
    const codeCharError = !isCorrect;

    this.typedCodeLines[line] = typed + char;
    this.currentCharIdx = this.typedCodeLines[line].length;
    this.renderCodeLine(line);
    if (codeCharError) {
      this.resetCombo();
      this.triggerWordError(line, true);
    }
    this.scrollCodeIntoView();
    this.updateCodeCaretPosition();
    this.updateHud();
    this.updateLiveStats();

    if (this.currentLineIdx === this.codeLines.length - 1 &&
        this.typedCodeLines[line].length >= body.length) {
      if (this.typedCodeLines[line] === body) this.incrementCombo();
      this.finish();
    }
  }

  notifyNextKey(char) {
    const key = char === undefined ? null : char;
    if (typeof this.onNextKey === 'function') {
      try { this.onNextKey(key); } catch (e) { /* ignore */ }
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' &&
        typeof CustomEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('typing-next-key', { detail: { key } }));
      } catch (e) { /* ignore */ }
    }
  }

  /* ============================================================
     GHOST PACER CARET
     ============================================================ */
  setupGhostPacer() {
    this.ghostActive = false;
    this.ghostTargetWpm = 0;
    const settings = window.Settings ? window.Settings.get() : {};
    const choice = String(settings.ghostPacer || 'off');
    let wpm = 0;

    if (choice === 'pb') {
      let pbWpm = 0;
      try {
        const pbs = window.Statistics ? window.Statistics.getPersonalBests() : {};
        const modeKey = this.getGhostModeKey();
        if (pbs && pbs[modeKey] && Number(pbs[modeKey].wpm) > 0) {
          pbWpm = Number(pbs[modeKey].wpm);
        }
        if (!pbWpm && pbs && typeof pbs === 'object') {
          Object.values(pbs).forEach(pb => {
            if (pb && Number(pb.wpm) > pbWpm) pbWpm = Number(pb.wpm);
          });
        }
      } catch (e) { /* ignore */ }
      wpm = pbWpm || 40;
    } else if (choice !== 'off') {
      wpm = Number(choice) || 0;
    }

    if (wpm > 0) {
      this.ghostActive = true;
      this.ghostTargetWpm = Math.max(10, Math.min(300, wpm));
    }
    if (this.ghostCaret) this.ghostCaret.hidden = true;
  }

  getGhostModeKey() {
    const mode = this.mode;
    let option;
    if (mode === 'time') option = this.timeLimit;
    else if (mode === 'words') option = this.wordLimit;
    else if (mode === 'quote') option = this.quoteOption;
    else if (mode === 'code') option = this.codeLanguage;
    else if (mode === 'exam') option = this.examOption;
    else if (mode === 'custom') option = 'custom';
    else if (mode === 'drill') option = 'smart';
    else option = 'practice';
    return `${mode}:${option}`;
  }

  updateGhostCaret() {
    if (!this.ghostCaret) return;
    if (!this.ghostActive || !this.isActive || this.isFinished || !this.startTime) {
      this.ghostCaret.hidden = true;
      return;
    }

    const elapsed = this.getElapsedSeconds();
    const charPos = elapsed * ((this.ghostTargetWpm * 5) / 60);
    const pos = this.getGhostPositionAtChar(charPos);
    if (!pos) {
      this.ghostCaret.hidden = true;
      return;
    }

    this.ghostCaret.hidden = false;
    this.ghostCaret.style.left = `${Math.round(pos.x - (this.isCodeMode ? this.codeScrollX : 0))}px`;
    this.ghostCaret.style.top = `${Math.round(pos.y - this.scrollOffset + pos.h * 0.1)}px`;
    this.ghostCaret.style.height = `${Math.round(pos.h * 0.8)}px`;
  }

  getGhostPositionAtChar(charPos) {
    let remaining = Math.max(0, Math.floor(Number(charPos) || 0));

    if (this.isCodeMode) {
      for (let i = 0; i < this.codeLines.length; i++) {
        const line = this.codeLines[i] || '';
        const len = line.length;
        if (remaining <= len) {
          const lineEl = this.getCodeLineEl(i);
          if (!lineEl) return null;
          const children = lineEl.children;
          let x = lineEl.offsetLeft;
          let y = lineEl.offsetTop;
          let h = lineEl.offsetHeight || this.getCodeLineStep();
          if (children && children.length > 0) {
            if (remaining < len) {
              const ch = children[remaining];
              x = lineEl.offsetLeft + ch.offsetLeft;
              y = lineEl.offsetTop + ch.offsetTop;
              h = ch.offsetHeight || h;
            } else {
              const last = children[children.length - 1];
              x = lineEl.offsetLeft + last.offsetLeft + last.offsetWidth;
              y = lineEl.offsetTop + last.offsetTop;
              h = last.offsetHeight || h;
            }
          }
          return { x, y, h };
        }
        remaining -= len + 1;
      }
      return null;
    }

    for (let i = 0; i < this.words.length; i++) {
      const word = this.words[i] || '';
      const len = word.length;
      if (remaining <= len) {
        const wordEl = this.getWordEl(i);
        if (!wordEl) return null;
        const children = wordEl.children;
        let x = wordEl.offsetLeft;
        let y = wordEl.offsetTop;
        let h = wordEl.offsetHeight || 0;
        if (children && children.length > 0) {
          if (remaining < len) {
            const ch = children[remaining];
            x = wordEl.offsetLeft + ch.offsetLeft;
            y = wordEl.offsetTop + ch.offsetTop;
            h = ch.offsetHeight || h;
          } else {
            const last = children[children.length - 1];
            x = wordEl.offsetLeft + last.offsetLeft + last.offsetWidth;
            y = wordEl.offsetTop + last.offsetTop;
            h = last.offsetHeight || h;
          }
        }
        if (!h || h <= 0) h = 32;
        return { x, y, h };
      }
      remaining -= len + 1;
    }
    return null;
  }

  /* ============================================================
     METRICS
     ============================================================ */
  getElapsedSeconds() {
    if (!this.startTime) return 0;
    return Math.max((Date.now() - this.startTime) / 1000, 0);
  }

  calculateNetWpm() {
    const elapsed = Math.max(this.getElapsedSeconds(), 1);
    return Math.max(Math.round((this.correctChars / 5) / (elapsed / 60)), 0);
  }

  calculateRawWpm() {
    const elapsed = Math.max(this.getElapsedSeconds(), 1);
    return Math.max(Math.round((this.totalKeyStrokes / 5) / (elapsed / 60)), 0);
  }

  calculateAccuracy() {
    const total = this.correctChars + this.totalErrors + this.extraChars + this.missedChars;
    if (total <= 0) return 100;
    const acc = (this.correctChars / total) * 100;
    return Math.min(Math.max(Math.round(acc * 10) / 10, 0), 100);
  }

  calculateConsistency() {
    if (this.wpmHistory.length < 2) return 100;
    const values = this.wpmHistory.map(point => Number(point.wpm) || 0);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    if (mean <= 0) return 100;
    const variance = values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const consistency = Math.round(100 - (stdDev / mean) * 100);
    return Math.min(Math.max(consistency, 0), 100);
  }

  updateHud() {
    if (!this.timerEl) return;
    if (this.mode === 'time' || this.mode === 'exam') {
      this.timerEl.textContent = String(Math.max(0, Math.ceil(this.timeRemaining)));
    } else if (this.isCodeMode) {
      const line = Math.min(this.currentLineIdx + 1, this.codeLines.length);
      this.timerEl.textContent = `${line}/${this.codeLines.length}`;
    } else {
      const completed = Math.min(this.currentWordIdx, this.words.length);
      this.timerEl.textContent = `${completed}/${this.words.length}`;
    }
  }

  updateLiveStats() {
    const settings = window.Settings ? window.Settings.get() : {};
    if (this.liveWpmEl) {
      if (settings.showLiveWpm === false) {
        this.liveWpmEl.textContent = '0';
      } else if (this.isActive) {
        this.liveWpmEl.textContent = String(this.calculateNetWpm());
      }
    }
    if (this.liveAccEl) {
      if (settings.showLiveAcc === false) {
        this.liveAccEl.textContent = '100%';
      } else if (this.isActive || this.isFinished) {
        this.liveAccEl.textContent = `${Math.round(this.calculateAccuracy())}%`;
      }
    }
  }

  /* ============================================================
     FINISH
     ============================================================ */
  finish() {
    if (this.isFinished) return;
    this.isFinished = true;
    this.isActive = false;
    this.clearTimers();
    if (document.body) document.body.classList.remove('focus-mode');
    if (this.ghostCaret) this.ghostCaret.hidden = true;

    const elapsed = this.getElapsedSeconds();
    const isFixedTimer = this.mode === 'time' || this.mode === 'exam';
    const reportTime = isFixedTimer
      ? this.timeLimit
      : Math.max(Math.round(elapsed), 1);
    const durationSeconds = isFixedTimer
      ? this.timeLimit
      : Math.max(elapsed, 1);

    const durationMinutes = Math.max(durationSeconds / 60, 1 / 60);
    const netWpm = Math.max(Math.round((this.correctChars / 5) / durationMinutes), 0);
    const rawWpm = Math.max(Math.round((this.totalKeyStrokes / 5) / durationMinutes), 0);
    const accuracy = this.calculateAccuracy();
    const consistency = this.calculateConsistency();

    // Exam scoring: Gross WPM = all typed chars / 5 / minutes.
    // Official Net WPM = Gross WPM - (errors / minutes).
    const errorCount = this.totalErrors + this.extraChars + this.missedChars;
    const grossWpm = rawWpm;
    const examNetWpm = Math.max(
      Math.round(grossWpm - (errorCount / durationMinutes)),
      0
    );
    const finalWpm = this.mode === 'exam' ? examNetWpm : netWpm;

    // Make sure the WPM chart always has at least two points
    const finalPoint = {
      second: reportTime,
      wpm: finalWpm,
      rawWpm,
      errors: this.secondErrors
    };
    if (this.wpmHistory.length === 0) {
      this.wpmHistory.push({ second: 1, wpm: finalWpm, rawWpm, errors: this.totalErrors });
      this.wpmHistory.push(finalPoint);
    } else if (this.wpmHistory.length === 1) {
      this.wpmHistory.push(finalPoint);
    } else {
      const last = this.wpmHistory[this.wpmHistory.length - 1];
      if (last.second === reportTime) {
        last.wpm = finalWpm;
        last.rawWpm = rawWpm;
      } else if (last.second < reportTime) {
        this.wpmHistory.push(finalPoint);
      } else {
        last.wpm = finalWpm;
        last.rawWpm = rawWpm;
      }
    }

    // Collect misspelled words for the practice drill
    const errorWordsSet = new Set();
    if (this.mode !== 'code') {
      this.words.forEach((original, index) => {
        const typed = this.typedWords[index] || '';
        const submitted = this.submitted[index] || false;
        if ((submitted || index < this.currentWordIdx) && typed !== original && typed.length > 0) {
          const clean = original.replace(/[^a-zA-Z0-9']/g, '').toLowerCase().trim();
          if (clean.length > 0) errorWordsSet.add(clean);
        } else if (index === this.currentWordIdx && this.mode !== 'time' && this.mode !== 'exam' && typed !== original && typed.length > 0) {
          const clean = original.replace(/[^a-zA-Z0-9']/g, '').toLowerCase().trim();
          if (clean.length > 0) errorWordsSet.add(clean);
        }
      });
    }

    const mode = this.mode;
    let option;
    let modeLabel;
    if (mode === 'time') {
      option = this.timeLimit;
      modeLabel = `time ${this.timeLimit}`;
    } else if (mode === 'words') {
      option = this.wordLimit;
      modeLabel = `words ${this.wordLimit}`;
    } else if (mode === 'quote') {
      option = this.quoteOption;
      modeLabel = `quote ${this.quoteOption}`;
    } else if (mode === 'code') {
      option = this.codeLanguage;
      modeLabel = `code ${this.codeLanguage}`;
    } else if (mode === 'exam') {
      const categoryLabel = this.examCategory === 'data-entry'
        ? 'Data Entry'
        : this.examCategory.toUpperCase();
      option = this.examOption;
      modeLabel = `exam ${this.examOption} min · ${categoryLabel} · target ${this.examTarget} wpm`;
    } else if (mode === 'custom') {
      option = 'custom';
      modeLabel = this.customChapterCount > 1 && this.customChapterIndex !== null
        ? `custom · chapter ${this.customChapterIndex + 1}/${this.customChapterCount}`
        : 'custom';
    } else if (mode === 'drill') {
      option = 'smart';
      modeLabel = 'smart weakness drill';
    } else {
      option = 'practice';
      modeLabel = 'practice';
    }

    const examPassed = mode === 'exam'
      ? examNetWpm >= this.examTarget
      : null;

    const summary = {
      wpm: finalWpm,
      netWpm: finalWpm,
      grossWpm,
      rawWpm: mode === 'exam' ? grossWpm : rawWpm,
      acc: accuracy,
      consistency,
      correctChars: this.correctChars,
      incorrectChars: this.totalErrors,
      extraChars: this.extraChars,
      missedChars: this.missedChars,
      totalChars: this.totalKeyStrokes,
      time: reportTime,
      mode,
      option,
      modeLabel,
      modeKey: `${mode}:${option}`,
      quoteAuthor: this.quoteAuthor,
      codeLanguage: mode === 'code' ? this.codeLanguage : undefined,
      examOption: mode === 'exam' ? this.examOption : undefined,
      examCategory: mode === 'exam' ? this.examCategory : undefined,
      examTarget: mode === 'exam' ? this.examTarget : undefined,
      examPassed,
      errorsCount: errorCount,
      strictExamLock: mode === 'exam' ? this.isStrictExamLocked() : undefined,
      examPassageTitle: mode === 'exam' ? this.examPassageTitle : undefined,
      examBenchmark35: mode === 'exam' ? this.examBenchmark35 : undefined,
      examBenchmark40: mode === 'exam' ? this.examBenchmark40 : undefined,
      combo: this.combo,
      maxCombo: this.maxCombo,
      customChapterIndex: this.customChapterIndex,
      customChapterCount: this.customChapterCount,
      date: Date.now(),
      wpmHistory: this.wpmHistory,
      errorWords: Array.from(errorWordsSet)
    };

    this.updateLiveStats();
    if (typeof this.onComplete === 'function') this.onComplete(summary);
  }
}

if (typeof window !== 'undefined') {
  window.TypingEngine = TypingEngine;
}
