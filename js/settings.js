/**
 * Settings Manager — persists preferences in localStorage and applies
 * themes, fonts, caret styles, and behavior flags to the document.
 */

const SETTINGS_KEY = 'rupesh_typing_settings_v1';

const DEFAULT_SETTINGS = {
  theme: 'serika-dark',
  mode: 'time',              // time | words | quote | code | exam | custom
  timeOption: 30,            // 15, 30, 60, 120
  wordOption: 50,            // 10, 25, 50, 100
  quoteOption: 'medium',     // short, medium, long
  practiceOption: 'weak words',
  codeLanguage: 'javascript', // javascript | python | html | cpp
  examCategory: 'ssc',       // ssc | banking | court | data-entry
  examOption: 5,             // 5, 10, 15 minutes
  examTarget: 35,            // 35 | 40 WPM pass target
  strictExamLock: true,      // disable backspace in exam mode
  ghostPacer: 'off',         // off | pb | 40 | 60 | 80 | 100
  fingerGuide: false,        // on-screen finger zone guide
  dailyGoalMinutes: 15,      // daily practice goal in minutes
  punctuation: false,
  numbers: false,
  difficulty: 'normal',
  fontFamily: 'JetBrains Mono',
  fontSize: 'medium',        // small | medium | large | xlarge
  caretStyle: 'line',        // line | block | underline | off
  smoothCaret: true,
  sound: true,
  soundOnClick: 'click',
  soundVolume: 0.08,
  showLiveWpm: true,
  showLiveAcc: true,
  focusMode: false,
  confidenceMode: false,
  freedomMode: false,
  stopOnError: 'off',        // off | letter | word
  customText: '',
  customChapters: [],        // [{ title, text }] from files/articles
  customChapterIdx: 0,
  customSourceName: ''
};

const THEMES = [
  { id: 'serika-dark', name: 'Serika Dark', bg: '#323437', main: '#e2b714', sub: '#646669', text: '#d1d0c5', error: '#ca4754', subAlt: '#2c2e31' },
  { id: 'dracula', name: 'Dracula', bg: '#282a36', main: '#bd93f9', sub: '#6272a4', text: '#f8f8f2', error: '#ff5555', subAlt: '#21222c' },
  { id: 'nord', name: 'Nord', bg: '#2e3440', main: '#88c0d0', sub: '#4c566a', text: '#d8dee9', error: '#bf616a', subAlt: '#272c36' },
  { id: 'matrix', name: 'Matrix', bg: '#0d0208', main: '#15ff00', sub: '#008f11', text: '#00ff41', error: '#ff3131', subAlt: '#050a05' },
  { id: 'catppuccin', name: 'Catppuccin', bg: '#1e1e2e', main: '#cba6f7', sub: '#6c7086', text: '#cdd6f4', error: '#f38ba8', subAlt: '#181825' },
  { id: 'light', name: 'Light', bg: '#eaeef2', main: '#0969da', sub: '#6e7781', text: '#24292f', error: '#cf222e', subAlt: '#dfe5ea' },
  { id: 'gruvbox', name: 'Gruvbox', bg: '#282828', main: '#fabd2f', sub: '#a89984', text: '#ebdbb2', error: '#fb4934', subAlt: '#1d2021' },
  { id: 'carbon', name: 'Carbon', bg: '#313131', main: '#f66e0d', sub: '#828282', text: '#f5e6c8', error: '#e63946', subAlt: '#2b2b2b' }
];

const FONTS = ['JetBrains Mono', 'Roboto Mono', 'Space Mono'];

const FONT_SIZE_MAP = {
  small: { size: '1.2rem', line: '2rem' },
  medium: { size: '1.5rem', line: '2.4rem' },
  large: { size: '1.75rem', line: '2.7rem' },
  xlarge: { size: '2rem', line: '3.1rem' }
};

let currentSettings = { ...DEFAULT_SETTINGS };

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        currentSettings = { ...DEFAULT_SETTINGS, ...parsed };
      }
    }
  } catch (e) {
    currentSettings = { ...DEFAULT_SETTINGS };
  }

  // Validate values that drive CSS/layout
  if (!THEMES.some(t => t.id === currentSettings.theme)) currentSettings.theme = 'serika-dark';
  if (!FONT_SIZE_MAP[currentSettings.fontSize]) currentSettings.fontSize = 'medium';
  if (!['line', 'block', 'underline', 'off'].includes(currentSettings.caretStyle)) {
    currentSettings.caretStyle = 'line';
  }
  if (!['time', 'words', 'quote', 'code', 'exam', 'custom'].includes(currentSettings.mode)) {
    currentSettings.mode = 'time';
  }
  if (!['javascript', 'python', 'html', 'cpp'].includes(currentSettings.codeLanguage)) {
    currentSettings.codeLanguage = 'javascript';
  }
  if (!['ssc', 'banking', 'court', 'data-entry'].includes(currentSettings.examCategory)) {
    currentSettings.examCategory = 'ssc';
  }
  if (![5, 10, 15].includes(Number(currentSettings.examOption))) {
    currentSettings.examOption = 5;
  } else {
    currentSettings.examOption = Number(currentSettings.examOption);
  }
  if (![35, 40].includes(Number(currentSettings.examTarget))) {
    currentSettings.examTarget = 35;
  } else {
    currentSettings.examTarget = Number(currentSettings.examTarget);
  }
  if (!['off', 'pb', '40', '60', '80', '100'].includes(String(currentSettings.ghostPacer))) {
    currentSettings.ghostPacer = 'off';
  }
  currentSettings.strictExamLock = currentSettings.strictExamLock !== false;
  currentSettings.fingerGuide = currentSettings.fingerGuide === true;
  if (![5, 10, 15, 20, 30].includes(Number(currentSettings.dailyGoalMinutes))) {
    currentSettings.dailyGoalMinutes = 15;
  } else {
    currentSettings.dailyGoalMinutes = Number(currentSettings.dailyGoalMinutes);
  }
  if (!Array.isArray(currentSettings.customChapters)) {
    currentSettings.customChapters = [];
  }
  currentSettings.customChapterIdx = Math.max(
    0,
    Math.min(Number(currentSettings.customChapterIdx) || 0, Math.max(currentSettings.customChapters.length - 1, 0))
  );
  return currentSettings;
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(currentSettings));
  } catch (e) {
    // Storage can be unavailable in private modes; the app still works in memory.
  }
}

function getSettings() {
  return currentSettings;
}

function initSettings() {
  loadSettings();
  applySettings(currentSettings);
  return currentSettings;
}

function getTheme(themeId) {
  return THEMES.find(t => t.id === themeId) || THEMES[0];
}

function applySettings(settings) {
  const html = document.documentElement;
  const theme = getTheme(settings.theme);

  html.setAttribute('data-theme', theme.id);
  html.setAttribute('data-caret', settings.caretStyle || 'line');
  html.classList.toggle('no-smooth', settings.smoothCaret === false);

  const font = FONTS.includes(settings.fontFamily) ? settings.fontFamily : FONTS[0];
  html.style.setProperty('--font-family', `"${font}", "JetBrains Mono", monospace`);

  const metrics = FONT_SIZE_MAP[settings.fontSize] || FONT_SIZE_MAP.medium;
  html.style.setProperty('--typing-font-size', metrics.size);
  html.style.setProperty('--typing-line-height', metrics.line);

  const select = document.getElementById('themeSelect');
  if (select && select.value !== theme.id) select.value = theme.id;

  window.dispatchEvent(new CustomEvent('typing-settings-applied', { detail: settings }));
}

function updateSettings(patch) {
  currentSettings = { ...currentSettings, ...patch };
  saveSettings();
  applySettings(currentSettings);
  window.dispatchEvent(new CustomEvent('typing-settings-changed', { detail: currentSettings }));
  return currentSettings;
}

function resetStats() {
  if (window.Statistics && typeof window.Statistics.clearAllData === 'function') {
    window.Statistics.clearAllData();
  }
}

function exportSettings() {
  try {
    const dataStr = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(currentSettings, null, 2));
    const anchor = document.createElement('a');
    anchor.setAttribute('href', dataStr);
    anchor.setAttribute('download', `rupesh-typing-settings-${Date.now()}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return true;
  } catch (e) {
    return false;
  }
}

function importSettings(jsonStr) {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    updateSettings(parsed);
    return true;
  } catch (e) {
    return false;
  }
}

if (typeof window !== 'undefined') {
  window.Settings = {
    init: initSettings,
    get: getSettings,
    update: updateSettings,
    apply: applySettings,
    getTheme,
    export: exportSettings,
    import: importSettings,
    THEMES,
    FONTS,
    DEFAULTS: DEFAULT_SETTINGS
  };
}
