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
    this.onComplete = options.onComplete || (() => {});

    // Word state
    this.words = [];
    this.typedWords = [];
    this.submitted = [];
    this.wordMissed = [];
    this.spaceCorrected = [];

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

    // Live metrics
    this.timeRemaining = 30;
    this.elapsedSeconds = 0;
    this.lastRecordedSecond = 0;
    this.scrollOffset = 0;
    this.tabPressed = false;
    this.suppressInputUntil = 0;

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
    this.words = Array.isArray(wordsList) ? [...wordsList] : [];
    this.mode = options.mode || settings.mode || 'time';
    this.timeLimit = Number(options.timeOption) || Number(settings.timeOption) || 30;
    this.wordLimit = Number(options.wordOption) || Number(settings.wordOption) || this.words.length || 50;
    this.quoteOption = options.quoteOption || settings.quoteOption || 'medium';
    this.customOption = options.customOption !== undefined ? options.customOption : null;
    this.quoteAuthor = options.quoteAuthor || null;

    this.reset();

    this.timeRemaining = this.timeLimit;
    this.renderWords();
    this.updateHud();
    this.updateLiveStats();

    if (this.isTouchDevice()) {
      this.showOverlay();
    }

    // Position the caret once layout is available
    setTimeout(() => {
      if (this.currentWordIdx < this.words.length) {
        const active = this.getWordEl(this.currentWordIdx);
        if (active) this.scrollWordIntoView(active);
        this.updateCaretPosition();
      }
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
    this.spaceCorrected = this.words.map(() => false);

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
      this.spaceCorrected.push(false);
      frag.appendChild(this.buildWordElement(wordIdx));
    });
    this.wordsWrapper.appendChild(frag);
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
      this.suppressInputUntil = Date.now() + 80;
      this.handleCtrlBackspace();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (this.isFinished) return;

    if (e.key === 'Backspace') {
      if (e.preventDefault) e.preventDefault();
      this.suppressInputUntil = Date.now() + 80;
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
    if (inputType === 'deleteWordBackward') {
      const settings = window.Settings ? window.Settings.get() : {};
      if (!settings.confidenceMode) this.handleCtrlBackspace();
      this.hiddenInput.value = '';
      return;
    }
    if (inputType === 'deleteContentBackward' || inputType === 'deleteContentForward') {
      const settings = window.Settings ? window.Settings.get() : {};
      if (!settings.confidenceMode) this.handleBackspace();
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

    if (this.mode === 'time') {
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

    if (index < original.length) {
      if (char === original[index]) {
        this.correctChars++;
        this.playSound('click');
      } else {
        this.totalErrors++;
        this.secondErrors++;
        this.playSound('error');
        if (window.Statistics && window.Statistics.recordMistype) {
          window.Statistics.recordMistype(original[index]);
        }
      }
    } else {
      this.extraChars++;
      this.secondErrors++;
      this.playSound('error');
    }

    this.typedWords[this.currentWordIdx] += char;
    this.currentLetterIdx = this.typedWords[this.currentWordIdx].length;

    this.renderWord(this.currentWordIdx);
    this.updateCaretPosition();
    const wordEl = this.getWordEl(this.currentWordIdx);
    if (wordEl) this.scrollWordIntoView(wordEl);

    if (this.mode === 'time' && this.currentWordIdx >= this.words.length - 12) {
      this.appendMoreWords();
    }

    this.updateHud();
    this.updateLiveStats();

    // Non-timed modes end as soon as the final word's last letter is typed
    if (this.mode !== 'time' &&
        this.currentWordIdx === this.words.length - 1 &&
        this.currentLetterIdx >= original.length) {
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
    const missing = Math.max(0, original.length - typed.length);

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

    if (this.currentWordIdx >= this.words.length) {
      this.finish();
      return;
    }

    if (this.mode === 'time' && this.currentWordIdx >= this.words.length - 12) {
      this.appendMoreWords();
    }

    this.renderWord(this.currentWordIdx);
    const nextWordEl = this.getWordEl(this.currentWordIdx);
    if (nextWordEl) this.scrollWordIntoView(nextWordEl);
    this.updateCaretPosition();
    this.updateHud();
    this.updateLiveStats();
  }

  handleBackspace() {
    if (this.isFinished) return;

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
    if (this.mode === 'time') {
      this.timerEl.textContent = String(Math.max(0, Math.ceil(this.timeRemaining)));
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

    const elapsed = this.getElapsedSeconds();
    const reportTime = this.mode === 'time'
      ? this.timeLimit
      : Math.max(Math.round(elapsed), 1);
    const durationSeconds = this.mode === 'time'
      ? this.timeLimit
      : Math.max(elapsed, 1);

    const durationMinutes = Math.max(durationSeconds / 60, 1 / 60);
    const netWpm = Math.max(Math.round((this.correctChars / 5) / durationMinutes), 0);
    const rawWpm = Math.max(Math.round((this.totalKeyStrokes / 5) / durationMinutes), 0);
    const accuracy = this.calculateAccuracy();
    const consistency = this.calculateConsistency();

    // Make sure the WPM chart always has at least two points
    const finalPoint = {
      second: reportTime,
      wpm: netWpm,
      rawWpm,
      errors: this.secondErrors
    };
    if (this.wpmHistory.length === 0) {
      this.wpmHistory.push({ second: 1, wpm: netWpm, rawWpm, errors: this.totalErrors });
      this.wpmHistory.push(finalPoint);
    } else if (this.wpmHistory.length === 1) {
      this.wpmHistory.push(finalPoint);
    } else {
      const last = this.wpmHistory[this.wpmHistory.length - 1];
      if (last.second === reportTime) {
        last.wpm = netWpm;
        last.rawWpm = rawWpm;
      } else if (last.second < reportTime) {
        this.wpmHistory.push(finalPoint);
      } else {
        last.wpm = netWpm;
        last.rawWpm = rawWpm;
      }
    }

    // Collect misspelled words for the practice drill
    const errorWordsSet = new Set();
    this.words.forEach((original, index) => {
      const typed = this.typedWords[index] || '';
      const submitted = this.submitted[index] || false;
      if ((submitted || index < this.currentWordIdx) && typed !== original && typed.length > 0) {
        const clean = original.replace(/[^a-zA-Z0-9']/g, '').toLowerCase().trim();
        if (clean.length > 0) errorWordsSet.add(clean);
      } else if (index === this.currentWordIdx && this.mode !== 'time' && typed !== original && typed.length > 0) {
        const clean = original.replace(/[^a-zA-Z0-9']/g, '').toLowerCase().trim();
        if (clean.length > 0) errorWordsSet.add(clean);
      }
    });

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
    } else if (mode === 'custom') {
      option = 'custom';
      modeLabel = 'custom';
    } else {
      option = 'practice';
      modeLabel = 'practice';
    }

    const summary = {
      wpm: netWpm,
      rawWpm,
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
