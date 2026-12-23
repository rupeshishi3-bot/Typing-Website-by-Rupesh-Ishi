/**
 * Statistics — stores test history, personal bests, and mistyped keys in
 * localStorage, computes aggregate stats, and draws canvas charts.
 */

const HISTORY_KEY = 'rupesh_typing_history_v1';
const PB_KEY = 'rupesh_typing_pbs_v1';
const MISTYPES_KEY = 'rupesh_typing_mistypes_v1';
const KEY_STATS_KEY = 'rupesh_typing_keystats_v1';
const BIGRAM_STATS_KEY = 'rupesh_typing_bigramstats_v1';
const DAILY_KEY = 'rupesh_typing_daily_v1';

const SHIFT_KEY_MAP = {
  '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6',
  '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=', '{': '[',
  '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/'
};

function normalizeKey(char) {
  if (!char || typeof char !== 'string') return '';
  if (char === ' ') return ' ';
  if (char === '\n' || char === '\t') return '';
  let key = char;
  if (SHIFT_KEY_MAP[key]) key = SHIFT_KEY_MAP[key];
  if (key.length === 1) return key.toLowerCase();
  return '';
}

function dateKey(timestamp) {
  const d = new Date(timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

function getHistory() {
  const history = safeRead(HISTORY_KEY, []);
  return Array.isArray(history) ? history : [];
}

function getPersonalBests() {
  const pbs = safeRead(PB_KEY, {});
  return pbs && typeof pbs === 'object' && !Array.isArray(pbs) ? pbs : {};
}

function getPersonalBestKey(result) {
  if (result.modeKey) return result.modeKey;
  const mode = result.mode || 'time';
  if (mode === 'time') return `time:${result.timeOption || result.time || 30}`;
  if (mode === 'words') return `words:${result.wordOption || result.totalWords || 50}`;
  if (mode === 'quote') return `quote:${result.quoteOption || 'medium'}`;
  if (mode === 'code') return `code:${result.codeLanguage || 'javascript'}`;
  if (mode === 'exam') return `exam:${result.examOption || 5}`;
  if (mode === 'custom') return 'custom';
  if (mode === 'practice') return 'practice';
  if (mode === 'drill') return 'drill';
  return mode;
}

function saveResult(result) {
  const entry = { ...result };
  const modeKey = getPersonalBestKey(entry);
  entry.modeKey = modeKey;

  // History (newest first, capped at 150 tests)
  const history = getHistory();
  history.unshift(entry);
  if (history.length > 150) history.length = 150;
  if (!safeWrite(HISTORY_KEY, history)) {
    // Retry without the per-second WPM trace if storage is tight
    const slim = history.map(item => ({ ...item, wpmHistory: [] }));
    safeWrite(HISTORY_KEY, slim);
  }

  // Personal best
  const pbs = getPersonalBests();
  const previous = pbs[modeKey];
  let isNewPB = false;

  if (!previous || entry.wpm > previous.wpm) {
    pbs[modeKey] = {
      wpm: entry.wpm,
      rawWpm: entry.rawWpm,
      acc: entry.acc,
      consistency: entry.consistency,
      date: entry.date || Date.now()
    };
    safeWrite(PB_KEY, pbs);
    isNewPB = true;
  }

  // Daily streak / goal logging
  recordDailyPractice(entry);
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent('typing-stats-updated', { detail: entry }));
    } catch (e) { /* ignore */ }
  }

  return { isNewPB, currentPB: pbs[modeKey] || null, modeKey };
}

function recordMistype(char) {
  if (!char || char.length !== 1 || char === ' ') return;
  const c = char.toLowerCase();
  const mistypes = getMistypes();
  mistypes[c] = (mistypes[c] || 0) + 1;
  safeWrite(MISTYPES_KEY, mistypes);
}

function getMistypes() {
  const data = safeRead(MISTYPES_KEY, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

/* ============================================================
   ADAPTIVE KEY & BIGRAM STATS
   ============================================================ */

function getKeyStats() {
  const data = safeRead(KEY_STATS_KEY, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

function recordKeyStat(char, correct, latencyMs) {
  const key = normalizeKey(char);
  if (!key) return;
  const stats = getKeyStats();
  const entry = stats[key] || { hits: 0, errors: 0, timeMs: 0, count: 0 };
  if (correct) entry.hits = (Number(entry.hits) || 0) + 1;
  else entry.errors = (Number(entry.errors) || 0) + 1;
  const ms = Number.isFinite(latencyMs) ? Math.max(30, Math.min(3000, latencyMs)) : 250;
  entry.timeMs = (Number(entry.timeMs) || 0) + ms;
  entry.count = (Number(entry.count) || 0) + 1;
  stats[key] = entry;
  safeWrite(KEY_STATS_KEY, stats);
}

function getBigramStats() {
  const data = safeRead(BIGRAM_STATS_KEY, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

function recordBigramStat(unit, correct, latencyMs) {
  const key = String(unit || '').toLowerCase();
  if (!/^[a-z]{2,3}$/.test(key)) return;
  const stats = getBigramStats();
  const entry = stats[key] || { hits: 0, errors: 0, timeMs: 0, count: 0 };
  if (correct) entry.hits = (Number(entry.hits) || 0) + 1;
  else entry.errors = (Number(entry.errors) || 0) + 1;
  const ms = Number.isFinite(latencyMs) ? Math.max(30, Math.min(3000, latencyMs)) : 250;
  entry.timeMs = (Number(entry.timeMs) || 0) + ms;
  entry.count = (Number(entry.count) || 0) + 1;
  stats[key] = entry;
  safeWrite(BIGRAM_STATS_KEY, stats);
}

function weaknessScore(entry) {
  const attempts = (Number(entry.hits) || 0) + (Number(entry.errors) || 0);
  if (attempts <= 0) return -Infinity;
  const accuracy = (Number(entry.hits) || 0) / attempts;
  const count = Math.max(Number(entry.count) || attempts, 1);
  const avgMs = (Number(entry.timeMs) || 0) / count;
  const speedPenalty = Math.max(0, Math.min(2.2, (avgMs - 130) / 260));
  return (1 - accuracy) * 7 + speedPenalty + Math.log10(attempts + 1) * 0.12;
}

function describeWeakness(unit, type, entry) {
  const attempts = (Number(entry.hits) || 0) + (Number(entry.errors) || 0);
  const accuracy = attempts > 0
    ? Math.round(((Number(entry.hits) || 0) / attempts) * 1000) / 10
    : 100;
  const avgMs = Math.round((Number(entry.timeMs) || 0) / Math.max(Number(entry.count) || attempts, 1));
  return {
    unit,
    type,
    accuracy,
    avgMs,
    attempts,
    weakness: weaknessScore(entry)
  };
}

function getWeaknessProfile(limit = 3) {
  const keyStats = getKeyStats();
  const bigramStats = getBigramStats();
  const items = [];

  Object.entries(keyStats).forEach(([unit, entry]) => {
    if (!/^[a-z]$/.test(unit) || !entry) return;
    const item = describeWeakness(unit, 'key', entry);
    if (item.attempts > 0) items.push(item);
  });

  Object.entries(bigramStats).forEach(([unit, entry]) => {
    if (!/^[a-z]{2,3}$/.test(unit) || !entry) return;
    const item = describeWeakness(unit, unit.length === 2 ? 'bigram' : 'trigram', entry);
    if (item.attempts > 0) {
      item.weakness += 0.25;
      items.push(item);
    }
  });

  items.sort((a, b) => (b.weakness - a.weakness) || (b.attempts - a.attempts));

  const chosen = [];
  for (const item of items) {
    if (chosen.some(existing => existing.unit.includes(item.unit) || item.unit.includes(existing.unit))) continue;
    chosen.push(item);
    if (chosen.length >= limit) break;
  }
  if (chosen.length < limit) {
    for (const item of items) {
      if (chosen.some(existing => existing.unit === item.unit)) continue;
      chosen.push(item);
      if (chosen.length >= limit) break;
    }
  }
  return chosen;
}

/* ============================================================
   DAILY PRACTICE LOG, STREAK & GOAL
   ============================================================ */

function getDailyLog() {
  const log = safeRead(DAILY_KEY, {});
  return log && typeof log === 'object' && !Array.isArray(log) ? log : {};
}

function recordDailyPractice(entry = {}) {
  const log = getDailyLog();
  const key = dateKey(entry.date || Date.now());
  const day = log[key] || { seconds: 0, words: 0, tests: 0 };
  day.seconds = Math.max(0, Math.round((Number(day.seconds) || 0) + (Number(entry.time) || 0)));
  const typedWords = (Number(entry.totalChars) || Number(entry.correctChars) || 0) / 5;
  day.words = Math.max(0, Math.round((Number(day.words) || 0) + typedWords));
  day.tests = (Number(day.tests) || 0) + 1;
  log[key] = day;

  const keys = Object.keys(log).sort();
  while (keys.length > 180) {
    delete log[keys.shift()];
  }
  safeWrite(DAILY_KEY, log);
}

function getDailyStreak(now = Date.now()) {
  const log = getDailyLog();
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);

  const hasPractice = (date) => {
    const day = log[dateKey(date)];
    return !!(day && ((Number(day.tests) || 0) > 0 || (Number(day.seconds) || 0) > 0));
  };

  if (!hasPractice(cursor)) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (hasPractice(cursor) && streak < 3650) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function getTodayProgress(goalMinutes = 15) {
  const log = getDailyLog();
  const today = log[dateKey(Date.now())] || { seconds: 0, words: 0, tests: 0 };
  const minutes = Math.max(1, Number(goalMinutes) || 15);
  const goalSeconds = minutes * 60;
  const seconds = Math.max(0, Math.round(Number(today.seconds) || 0));
  const percent = Math.min(100, Math.round((seconds / goalSeconds) * 100));
  return {
    seconds,
    words: Math.max(0, Math.round(Number(today.words) || 0)),
    tests: Number(today.tests) || 0,
    goalMinutes: minutes,
    goalSeconds,
    percent,
    streak: getDailyStreak()
  };
}

function getSummaryStats() {
  const history = getHistory();
  const totalTests = history.length;
  if (totalTests === 0) {
    return { totalTests: 0, totalTime: 0, avgWpm: 0, avgAcc: 0, bestWpm: 0, avgConsistency: 0 };
  }

  let totalTime = 0;
  let totalWpm = 0;
  let totalAcc = 0;
  let totalConsistency = 0;
  let bestWpm = 0;

  history.forEach(item => {
    totalTime += Number(item.time) || 0;
    totalWpm += Number(item.wpm) || 0;
    totalAcc += Number(item.acc) || 0;
    totalConsistency += Number(item.consistency) || 0;
    if ((Number(item.wpm) || 0) > bestWpm) bestWpm = Number(item.wpm) || 0;
  });

  return {
    totalTests,
    totalTime: Math.round(totalTime),
    avgWpm: Math.round(totalWpm / totalTests),
    avgAcc: Math.round((totalAcc / totalTests) * 10) / 10,
    avgConsistency: Math.round(totalConsistency / totalTests),
    bestWpm
  };
}

function clearAllData() {
  try {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(PB_KEY);
    localStorage.removeItem(MISTYPES_KEY);
    localStorage.removeItem(KEY_STATS_KEY);
    localStorage.removeItem(BIGRAM_STATS_KEY);
    localStorage.removeItem(DAILY_KEY);
    if (typeof window !== 'undefined' && window.Gamification && typeof window.Gamification.clear === 'function') {
      window.Gamification.clear();
    }
  } catch (e) {
    // ignore
  }
}

/* ============================================================
   CANVAS CHARTS
   ============================================================ */

function cssVar(name, fallback) {
  try {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  } catch (e) {
    return fallback;
  }
}

function prepareCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(Math.round(rect.width || 600), 240);
  const h = Math.max(Math.round(rect.height || 160), 110);
  const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function drawEmptyState(ctx, w, h, text, subColor) {
  ctx.fillStyle = subColor;
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2);
}

function drawWpmChart(canvasId, wpmHistory = []) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const prepared = prepareCanvas(canvas);
  if (!prepared) return;

  const { ctx, w, h } = prepared;
  const accent = cssVar('--main-color', '#e2b714');
  const errorColor = cssVar('--error-color', '#ca4754');
  const subColor = cssVar('--sub-color', '#646669');
  const borderColor = cssVar('--border-color', '#3f4246');

  const data = Array.isArray(wpmHistory) ? wpmHistory.filter(p => p && typeof p === 'object') : [];
  if (data.length === 0) {
    drawEmptyState(ctx, w, h, 'No WPM data recorded for this test', subColor);
    return;
  }

  const padding = { left: 38, right: 14, top: 12, bottom: 22 };
  const plotW = Math.max(w - padding.left - padding.right, 40);
  const plotH = Math.max(h - padding.top - padding.bottom, 40);
  const maxVal = Math.max(
    ...data.map(p => Math.max(Number(p.wpm) || 0, Number(p.rawWpm) || 0)),
    30
  ) + 10;

  const getX = (index) => {
    if (data.length === 1) return padding.left + plotW / 2;
    return padding.left + (index / (data.length - 1)) * plotW;
  };
  const getY = (value) => padding.top + plotH - (Math.max(Number(value) || 0, 0) / maxVal) * plotH;

  // Grid + Y labels
  ctx.font = '10px monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const value = Math.round((maxVal / 4) * i);
    const y = getY(value);
    ctx.strokeStyle = borderColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = subColor;
    ctx.fillText(String(value), padding.left - 6, y);
  }

  // X labels (first / last second)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = subColor;
  const firstSecond = data[0].second || 1;
  const lastSecond = data[data.length - 1].second || data.length;
  ctx.fillText(`${firstSecond}s`, padding.left, h - padding.bottom + 6);
  ctx.textAlign = 'right';
  ctx.fillText(`${lastSecond}s`, w - padding.right, h - padding.bottom + 6);

  const tracePath = (key) => {
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(data[0][key]));
    for (let i = 1; i < data.length; i++) {
      const prevX = getX(i - 1);
      const prevY = getY(data[i - 1][key]);
      const curX = getX(i);
      const curY = getY(data[i][key]);
      const midX = (prevX + curX) / 2;
      ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + curY) / 2);
    }
    ctx.lineTo(getX(data.length - 1), getY(data[data.length - 1][key]));
  };

  // Raw WPM
  tracePath('rawWpm');
  ctx.strokeStyle = subColor;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Net WPM with gradient fill
  tracePath('wpm');
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.lineTo(getX(data.length - 1), padding.top + plotH);
  ctx.lineTo(getX(0), padding.top + plotH);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + plotH);
  gradient.addColorStop(0, accent + '44');
  gradient.addColorStop(1, accent + '00');
  ctx.fillStyle = gradient;
  ctx.fill();

  // Error markers
  ctx.fillStyle = errorColor;
  data.forEach((point, index) => {
    if ((Number(point.errors) || 0) > 0) {
      ctx.beginPath();
      ctx.arc(getX(index), getY(point.wpm), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Final net WPM dot
  ctx.beginPath();
  ctx.arc(getX(data.length - 1), getY(data[data.length - 1].wpm), 3.5, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
}

function drawProgressChart(canvasId, history = []) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const prepared = prepareCanvas(canvas);
  if (!prepared) return;

  const { ctx, w, h } = prepared;
  const accent = cssVar('--main-color', '#e2b714');
  const subColor = cssVar('--sub-color', '#646669');
  const borderColor = cssVar('--border-color', '#3f4246');

  const list = (Array.isArray(history) ? history : [])
    .filter(item => item && typeof item === 'object')
    .slice(0, 40)
    .reverse();

  if (list.length === 0) {
    drawEmptyState(ctx, w, h, 'Complete a test to see your progress', subColor);
    return;
  }

  const padding = { left: 38, right: 14, top: 12, bottom: 20 };
  const plotW = Math.max(w - padding.left - padding.right, 40);
  const plotH = Math.max(h - padding.top - padding.bottom, 40);
  const maxVal = Math.max(...list.map(item => Number(item.wpm) || 0), 30) + 10;

  const getX = (index) => list.length === 1
    ? padding.left + plotW / 2
    : padding.left + (index / (list.length - 1)) * plotW;
  const getY = (value) => padding.top + plotH - ((Number(value) || 0) / maxVal) * plotH;

  ctx.font = '10px monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 3; i++) {
    const value = Math.round((maxVal / 3) * i);
    const y = getY(value);
    ctx.strokeStyle = borderColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = subColor;
    ctx.fillText(String(value), padding.left - 6, y);
  }

  ctx.beginPath();
  list.forEach((item, index) => {
    const x = getX(index);
    const y = getY(item.wpm);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  list.forEach((item, index) => {
    ctx.beginPath();
    ctx.arc(getX(index), getY(item.wpm), 3, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
  });
}

if (typeof window !== 'undefined') {
  window.Statistics = {
    getHistory,
    saveResult,
    getPersonalBests,
    recordMistype,
    getMistypes,
    getSummaryStats,
    clearAllData,
    drawWpmChart,
    drawProgressChart,
    normalizeKey,
    getKeyStats,
    recordKeyStat,
    getBigramStats,
    recordBigramStat,
    getWeaknessProfile,
    getDailyLog,
    getDailyStreak,
    getTodayProgress
  };
}
