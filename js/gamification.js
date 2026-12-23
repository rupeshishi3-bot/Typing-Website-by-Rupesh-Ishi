/**
 * Gamification — XP, levels, unlockable achievement badges and streak-based
 * progression. All state is saved locally and updated after every test.
 */

const GAMIFICATION_KEY = 'rupesh_typing_gamification_v1';

const TYPING_LEVELS = [
  { name: 'Beginner', icon: '🌱', xp: 0, color: '#34d399' },
  { name: 'Apprentice', icon: '⚡', xp: 300, color: '#38bdf8' },
  { name: 'Speedster', icon: '🚀', xp: 900, color: '#a78bfa' },
  { name: 'Keyboard Ninja', icon: '🥷', xp: 2000, color: '#fbbf24' },
  { name: 'Grandmaster', icon: '👑', xp: 4000, color: '#ff4d8d' }
];

const TYPING_BADGES = [
  {
    id: 'first-steps', name: 'First Steps', icon: '🎯', colors: ['#22c55e', '#14b8a6'],
    description: 'Complete your first typing test',
    check: stats => stats.tests >= 1,
    progress: stats => ({ current: Math.min(stats.tests, 1), target: 1, unit: 'test' })
  },
  {
    id: 'first-50', name: 'First 50 WPM', icon: '⚡', colors: ['#fbbf24', '#f97316'],
    description: 'Reach 50 WPM in any completed test',
    check: stats => stats.bestWpm >= 50,
    progress: stats => ({ current: Math.min(Math.round(stats.bestWpm), 50), target: 50, unit: 'WPM' })
  },
  {
    id: 'sniper', name: '100% Sniper Accuracy', icon: '🎯', colors: ['#22d3ee', '#3b82f6'],
    description: 'Finish a 100+ character test with 100% accuracy',
    check: stats => stats.perfectTests >= 1,
    progress: stats => ({ current: Math.min(stats.perfectTests, 1), target: 1, unit: 'perfect test' })
  },
  {
    id: 'streak-7', name: '7-Day Streak', icon: '🔥', colors: ['#f97316', '#ef4444'],
    description: 'Practice for 7 consecutive days',
    check: stats => stats.bestStreak >= 7,
    progress: stats => ({ current: Math.min(stats.bestStreak, 7), target: 7, unit: 'days' })
  },
  {
    id: 'code-warrior', name: 'Code Warrior', icon: '💻', colors: ['#a855f7', '#6366f1'],
    description: 'Complete 5 code typing tests',
    check: stats => stats.codeTests >= 5,
    progress: stats => ({ current: Math.min(stats.codeTests, 5), target: 5, unit: 'tests' })
  },
  {
    id: 'exam-passed', name: 'Exam Passed', icon: '🏛️', colors: ['#10b981', '#06b6d4'],
    description: 'Clear an exam simulation at a 35 or 40 WPM target',
    check: stats => stats.examPassedCount >= 1,
    progress: stats => ({ current: Math.min(stats.examPassedCount, 1), target: 1, unit: 'exam' })
  },
  {
    id: 'words-10k', name: '10,000 Words Typed', icon: '📚', colors: ['#6366f1', '#0ea5e9'],
    description: 'Type 10,000 words across all your tests',
    check: stats => stats.wordsTyped >= 10000,
    progress: stats => ({ current: Math.min(stats.wordsTyped, 10000), target: 10000, unit: 'words' })
  },
  {
    id: 'combo-50', name: 'Combo Virtuoso', icon: '🌈', colors: ['#ec4899', '#f43f5e'],
    description: 'Reach a 50x combo streak without a single error',
    check: stats => stats.maxCombo >= 50,
    progress: stats => ({ current: Math.min(stats.maxCombo, 50), target: 50, unit: 'x combo' })
  },
  {
    id: 'speed-80', name: 'Speedster 80', icon: '🚀', colors: ['#8b5cf6', '#38bdf8'],
    description: 'Reach 80 WPM in a single test',
    check: stats => stats.bestWpm >= 80,
    progress: stats => ({ current: Math.min(Math.round(stats.bestWpm), 80), target: 80, unit: 'WPM' })
  },
  {
    id: 'century', name: 'Century Club', icon: '💯', colors: ['#f59e0b', '#ef4444'],
    description: 'Break the 100 WPM barrier',
    check: stats => stats.bestWpm >= 100,
    progress: stats => ({ current: Math.min(Math.round(stats.bestWpm), 100), target: 100, unit: 'WPM' })
  },
  {
    id: 'metronome', name: 'Metronome', icon: '🎵', colors: ['#06b6d4', '#34d399'],
    description: 'Score 95%+ consistency on a full 100+ character test',
    check: stats => stats.bestConsistency >= 95 && stats.bestConsistencyChars >= 100,
    progress: stats => ({ current: Math.min(stats.bestConsistencyChars >= 100 ? stats.bestConsistency : 0, 95), target: 95, unit: '%' })
  },
  {
    id: 'polyglot', name: 'Polyglot Coder', icon: '🌐', colors: ['#fb923c', '#e879f9'],
    description: 'Practice code in 3 different programming languages',
    check: stats => Array.isArray(stats.codeLanguages) && stats.codeLanguages.length >= 3,
    progress: stats => ({ current: Math.min((stats.codeLanguages || []).length, 3), target: 3, unit: 'languages' })
  }
];

function emptyGamificationState() {
  return {
    version: 1,
    xp: 0,
    badges: [],
    stats: {
      tests: 0,
      wordsTyped: 0,
      totalChars: 0,
      totalTime: 0,
      bestWpm: 0,
      bestAccuracy: 0,
      bestConsistency: 0,
      bestConsistencyChars: 0,
      perfectTests: 0,
      maxCombo: 0,
      codeTests: 0,
      codeLanguages: [],
      examPassedCount: 0,
      bestStreak: 0,
      goalMet: false,
      xpEarnedTotal: 0
    }
  };
}

function loadGamificationState() {
  const base = emptyGamificationState();
  try {
    const raw = localStorage.getItem(GAMIFICATION_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      version: 1,
      xp: Math.max(0, Number(parsed.xp) || 0),
      badges: Array.isArray(parsed.badges) ? [...new Set(parsed.badges)] : [],
      stats: { ...base.stats, ...(parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {}) }
    };
  } catch (e) {
    return base;
  }
}

function saveGamificationState(state) {
  try {
    localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    return false;
  }
}

function getTypingLevelInfo(xp) {
  const safeXp = Math.max(0, Number(xp) || 0);
  let index = 0;
  for (let i = 0; i < TYPING_LEVELS.length; i++) {
    if (safeXp >= TYPING_LEVELS[i].xp) index = i;
  }
  const current = TYPING_LEVELS[index];
  const next = TYPING_LEVELS[index + 1] || null;
  const floor = current.xp;
  const ceil = next ? next.xp : current.xp;
  const span = next ? Math.max(1, ceil - floor) : 1;
  const into = Math.max(0, safeXp - floor);
  const progress = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  return {
    level: index + 1,
    title: current.name,
    icon: current.icon,
    color: current.color,
    xp: safeXp,
    levelFloorXp: floor,
    xpIntoLevel: next ? into : 0,
    xpForNext: next ? ceil - floor : 0,
    nextLevelXp: next ? ceil : null,
    nextTitle: next ? next.name : null,
    xpToNext: next ? Math.max(0, ceil - safeXp) : 0,
    progress,
    isMaxLevel: !next
  };
}

function calculateXpGain(entry = {}) {
  const wpm = Math.max(0, Number(entry.wpm) || 0);
  const acc = Math.max(0, Math.min(100, Number(entry.acc) || 0));
  const combo = Math.max(0, Number(entry.maxCombo) || 0);
  let xp = 25 + Math.min(wpm, 200) * 1.4 + acc * 0.25 + Math.min(combo, 100) * 0.6;
  if (entry.mode === 'code') xp += 20;
  if (entry.mode === 'exam') xp += entry.examPassed ? 60 : 25;
  if (acc === 100 && (Number(entry.totalChars) || 0) >= 100) xp += 30;
  if (entry.mode === 'drill' || entry.mode === 'practice') xp += 10;
  return Math.max(10, Math.round(xp));
}

function getBadgeDefinitions() {
  return TYPING_BADGES.map(badge => ({ ...badge }));
}

function getGamificationProfile() {
  const state = loadGamificationState();
  const levelInfo = getTypingLevelInfo(state.xp);
  const unlockedSet = new Set(state.badges);
  const badges = TYPING_BADGES.map(badge => {
    const unlocked = unlockedSet.has(badge.id);
    const progressInfo = typeof badge.progress === 'function' ? badge.progress(state.stats) : null;
    const current = progressInfo ? Number(progressInfo.current) || 0 : 0;
    const target = progressInfo ? Number(progressInfo.target) || 1 : 1;
    return {
      id: badge.id,
      name: badge.name,
      icon: badge.icon,
      colors: badge.colors,
      description: badge.description,
      unlocked,
      progress: {
        current,
        target,
        unit: progressInfo ? progressInfo.unit : '',
        percent: unlocked ? 100 : Math.max(0, Math.min(100, Math.round((current / target) * 100)))
      }
    };
  });
  return {
    xp: state.xp,
    level: levelInfo,
    badges,
    unlockedCount: badges.filter(b => b.unlocked).length,
    totalBadges: badges.length,
    stats: state.stats
  };
}

function recordGamificationTest(entry = {}) {
  const state = loadGamificationState();
  const stats = state.stats;
  const xpBefore = state.xp;
  const levelBefore = getTypingLevelInfo(xpBefore);

  // Update cumulative statistics
  stats.tests = (Number(stats.tests) || 0) + 1;
  const chars = Math.max(0, Number(entry.totalChars) || 0);
  stats.totalChars = (Number(stats.totalChars) || 0) + chars;
  stats.wordsTyped = (Number(stats.wordsTyped) || 0) + Math.round(chars / 5);
  stats.totalTime = (Number(stats.totalTime) || 0) + Math.max(0, Number(entry.time) || 0);
  stats.bestWpm = Math.max(Number(stats.bestWpm) || 0, Number(entry.wpm) || 0);
  const acc = Math.max(0, Math.min(100, Number(entry.acc) || 0));
  stats.bestAccuracy = Math.max(Number(stats.bestAccuracy) || 0, acc);
  if (acc === 100 && chars >= 100) {
    stats.perfectTests = (Number(stats.perfectTests) || 0) + 1;
  }
  const consistency = Math.max(0, Math.min(100, Number(entry.consistency) || 0));
  if (chars >= 100 && consistency >= (Number(stats.bestConsistency) || 0)) {
    stats.bestConsistency = consistency;
    stats.bestConsistencyChars = Math.max(Number(stats.bestConsistencyChars) || 0, chars);
  }
  stats.maxCombo = Math.max(Number(stats.maxCombo) || 0, Number(entry.maxCombo) || 0);
  if (entry.mode === 'code') {
    stats.codeTests = (Number(stats.codeTests) || 0) + 1;
    const lang = entry.codeLanguage || entry.option || 'javascript';
    if (!Array.isArray(stats.codeLanguages)) stats.codeLanguages = [];
    if (!stats.codeLanguages.includes(lang)) stats.codeLanguages.push(lang);
  }
  if (entry.mode === 'exam' && entry.examPassed) {
    stats.examPassedCount = (Number(stats.examPassedCount) || 0) + 1;
  }

  // Daily streak + goal check (Statistics records the daily log before this runs)
  try {
    if (window.Statistics && typeof window.Statistics.getDailyStreak === 'function') {
      stats.bestStreak = Math.max(Number(stats.bestStreak) || 0, window.Statistics.getDailyStreak());
    }
    if (window.Statistics && typeof window.Statistics.getTodayProgress === 'function') {
      const settings = window.Settings ? window.Settings.get() : {};
      const goal = Number(settings.dailyGoalMinutes) || 15;
      const today = window.Statistics.getTodayProgress(goal);
      if (today && (today.percent >= 100 || today.seconds >= goal * 60)) stats.goalMet = true;
    }
  } catch (e) { /* daily bonus is optional */ }

  // Award XP
  const xpGained = calculateXpGain(entry);
  state.xp = xpBefore + xpGained;
  stats.xpEarnedTotal = (Number(stats.xpEarnedTotal) || 0) + xpGained;
  const levelAfter = getTypingLevelInfo(state.xp);

  // Unlock new badges
  const newlyUnlocked = [];
  for (const badge of TYPING_BADGES) {
    if (state.badges.includes(badge.id)) continue;
    let earned = false;
    try { earned = !!badge.check(stats); } catch (e) { earned = false; }
    if (earned) {
      state.badges.push(badge.id);
      newlyUnlocked.push({
        id: badge.id,
        name: badge.name,
        icon: badge.icon,
        colors: badge.colors,
        description: badge.description
      });
    }
  }

  saveGamificationState(state);
  return {
    xpGained,
    totalXp: state.xp,
    levelBefore: levelBefore.level,
    levelAfter: levelAfter.level,
    levelTitleBefore: levelBefore.title,
    levelTitleAfter: levelAfter.title,
    leveledUp: levelAfter.level > levelBefore.level,
    newLevel: levelAfter,
    badgesUnlocked: newlyUnlocked,
    profile: getGamificationProfile()
  };
}

function clearGamification() {
  try {
    localStorage.removeItem(GAMIFICATION_KEY);
  } catch (e) { /* ignore */ }
}

if (typeof window !== 'undefined') {
  window.Gamification = {
    LEVELS: TYPING_LEVELS,
    BADGES: TYPING_BADGES,
    getProfile: getGamificationProfile,
    getLevelInfo: getTypingLevelInfo,
    getBadgeDefinitions,
    recordTest: recordGamificationTest,
    calculateXpGain,
    clear: clearGamification
  };
}
