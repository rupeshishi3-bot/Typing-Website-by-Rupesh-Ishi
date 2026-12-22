/**
 * Statistics — stores test history, personal bests, and mistyped keys in
 * localStorage, computes aggregate stats, and draws canvas charts.
 */

const HISTORY_KEY = 'rupesh_typing_history_v1';
const PB_KEY = 'rupesh_typing_pbs_v1';
const MISTYPES_KEY = 'rupesh_typing_mistypes_v1';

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
  if (mode === 'custom') return 'custom';
  if (mode === 'practice') return 'practice';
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
    drawProgressChart
  };
}
