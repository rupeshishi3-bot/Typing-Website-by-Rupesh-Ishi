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
  codeLanguage: 'javascript', // javascript | python | html | cpp | sql
  wordPack: 'everyday',      // everyday | tech | science | advanced | all
  quoteTopic: 'all',         // all | tech | success | philosophy | programming | movies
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
  {
    id: 'serika-dark', name: 'Serika Gold', tagline: 'Classic charcoal + vibrant amber & gold',
    bg: '#15161a', main: '#f6c453', sub: '#7e8492', text: '#f1f0e8', error: '#ff5d73',
    accent2: '#ff9f43', accent3: '#ff5d73', glow: '#f6c453', light: false
  },
  {
    id: 'cyberpunk', name: 'Cyberpunk Neon', tagline: 'Midnight purple + electric cyan & hot pink',
    bg: '#090716', main: '#00f0ff', sub: '#8076b8', text: '#f4ecff', error: '#ff2e88',
    accent2: '#ff2e88', accent3: '#a855f7', glow: '#00f0ff', light: false
  },
  {
    id: 'emerald-aurora', name: 'Emerald Aurora', tagline: 'Forest slate + glowing mint & emerald',
    bg: '#06130f', main: '#34f5a5', sub: '#5d8f83', text: '#e7fff6', error: '#ff6b81',
    accent2: '#22d3ee', accent3: '#a3e635', glow: '#34f5a5', light: false
  },
  {
    id: 'sunset-synthwave', name: 'Sunset Synthwave', tagline: 'Rich plum + coral orange & magenta',
    bg: '#1b0b24', main: '#ffb86c', sub: '#a37aa8', text: '#fff0e6', error: '#ff4d8d',
    accent2: '#ff6f61', accent3: '#e040fb', glow: '#ff6f61', light: false
  },
  {
    id: 'royal-indigo', name: 'Royal Indigo', tagline: 'Deep navy + electric violet & sky blue',
    bg: '#070d24', main: '#6ea8ff', sub: '#6f7fae', text: '#eef3ff', error: '#ff5c8a',
    accent2: '#8b5cf6', accent3: '#38bdf8', glow: '#6ea8ff', light: false
  },
  {
    id: 'dracula', name: 'Dracula Pop', tagline: 'Vivid purple, pink & mint on deep slate',
    bg: '#22212e', main: '#d3a6ff', sub: '#7d7aa8', text: '#f8f8f2', error: '#ff5c7c',
    accent2: '#ff79c6', accent3: '#8be9fd', glow: '#d3a6ff', light: false
  },
  {
    id: 'nord', name: 'Nord Frost', tagline: 'Arctic blue + frost cyan & soft lavender',
    bg: '#232936', main: '#8fd4e8', sub: '#70809c', text: '#e5edf7', error: '#f07a86',
    accent2: '#88c0d0', accent3: '#b48ead', glow: '#8fd4e8', light: false
  },
  {
    id: 'matrix', name: 'Matrix Hacker', tagline: 'Terminal black + electric neon green',
    bg: '#030a05', main: '#32ff6a', sub: '#2f8f4b', text: '#c8ffd8', error: '#ff4b5c',
    accent2: '#9dff3c', accent3: '#00e5a8', glow: '#32ff6a', light: false
  },
  {
    id: 'solarized-warm', name: 'Solarized Warm', tagline: 'Warm parchment + burnt orange & teal',
    bg: '#fdf6e3', main: '#cb4b16', sub: '#8a7f6a', text: '#3b3422', error: '#dc322f',
    accent2: '#e07a2f', accent3: '#2aa198', glow: '#e07a2f', light: true
  },
  {
    id: 'light', name: 'Crisp Daylight', tagline: 'Clean light mode with azure & violet',
    bg: '#f4f7fb', main: '#2563eb', sub: '#7a8699', text: '#162033', error: '#e11d48',
    accent2: '#7c3aed', accent3: '#06b6d4', glow: '#2563eb', light: true
  },
  {
    id: 'catppuccin', name: 'Catppuccin Pop', tagline: 'Pastel purple + pink & sky on mocha',
    bg: '#1e1e2e', main: '#cba6f7', sub: '#7f849c', text: '#cdd6f4', error: '#f38ba8',
    accent2: '#f5c2e7', accent3: '#89dceb', glow: '#cba6f7', light: false
  },
  {
    id: 'gruvbox', name: 'Gruvbox Ember', tagline: 'Warm retro dark + amber & ember red',
    bg: '#211f1d', main: '#fabd2f', sub: '#99897a', text: '#f2e6c9', error: '#fb4934',
    accent2: '#fe8019', accent3: '#b8bb26', glow: '#fabd2f', light: false
  }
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
  if (!['javascript', 'python', 'html', 'cpp', 'sql'].includes(currentSettings.codeLanguage)) {
    currentSettings.codeLanguage = 'javascript';
  }
  if (!['everyday', 'tech', 'science', 'advanced', 'all'].includes(currentSettings.wordPack)) {
    currentSettings.wordPack = 'everyday';
  }
  if (!['all', 'tech', 'success', 'philosophy', 'programming', 'movies'].includes(currentSettings.quoteTopic)) {
    currentSettings.quoteTopic = 'all';
  }
  if (!['short', 'medium', 'long'].includes(currentSettings.quoteOption)) {
    currentSettings.quoteOption = 'medium';
  }
  if (!['normal', 'expert'].includes(currentSettings.difficulty)) {
    currentSettings.difficulty = 'normal';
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
