/**
 * Word Generator — produces word streams for time, words, quote, code, exam,
 * custom, and practice modes with word packs, punctuation and numbers.
 */

function getPackDictionary(pack = 'everyday', difficulty = 'normal') {
  const common = Array.isArray(window.COMMON_WORDS)
    ? window.COMMON_WORDS
    : ['the', 'quick', 'brown', 'fox', 'jumps', 'over', 'the', 'lazy', 'dog'];
  const tech = Array.isArray(window.TECH_WORDS) ? window.TECH_WORDS : [];
  const science = Array.isArray(window.SCIENCE_WORDS) ? window.SCIENCE_WORDS : [];
  const advanced = Array.isArray(window.ADVANCED_WORDS) ? window.ADVANCED_WORDS : [];

  if (pack === 'tech' && tech.length) return tech;
  if (pack === 'science' && science.length) return science;
  if (pack === 'advanced' && advanced.length) return advanced;
  if (pack === 'all') {
    const combined = common.concat(tech, science, advanced);
    return combined.length ? combined : common;
  }
  if (difficulty === 'expert' && advanced.length) return advanced;
  return common;
}

function generateWords(options = {}) {
  const {
    mode = 'time',
    timeOption = 30,
    wordOption = 50,
    quoteOption = 'medium',
    quoteTopic = 'all',
    practiceOption = 'weak words',
    codeLanguage = 'javascript',
    examCategory = 'ssc',
    examOption = 5,
    examTarget = 35,
    weaknessUnits = null,
    punctuation = false,
    numbers = false,
    difficulty = 'normal',
    wordPack = 'everyday',
    customText = ''
  } = options;

  // Custom text mode
  if (mode === 'custom') {
    if (typeof customText === 'string' && customText.trim().length > 0) {
      return customText.trim().split(/\s+/).filter(Boolean);
    }
    return ['the', 'quick', 'brown', 'fox', 'jumps', 'over', 'the', 'lazy', 'dog'];
  }

  // Developer code mode: real multi-line snippets for JS, Python, HTML/CSS, C++, SQL
  if (mode === 'code') {
    const languages = (window.CODE_SNIPPETS && typeof window.CODE_SNIPPETS === 'object')
      ? window.CODE_SNIPPETS
      : {};
    const list = languages[codeLanguage] || languages.javascript || [];
    let snippet = null;
    if (list.length > 0) {
      snippet = list[Math.floor(Math.random() * list.length)];
    }
    const raw = snippet && typeof snippet.code === 'string'
      ? snippet.code
      : 'const answer = 42;\nconsole.log(answer);';
    const lines = raw.replace(/\r\n/g, '\n').split('\n').filter(line => line.trim().length > 0);
    return {
      words: lines,
      lines,
      language: codeLanguage,
      title: snippet && snippet.title ? snippet.title : '',
      author: ''
    };
  }

  // Smart adaptive weakness drill: words rich in the user's weakest keys/bigrams
  if (mode === 'drill') {
    let units = Array.isArray(weaknessUnits) ? weaknessUnits.filter(Boolean) : null;
    if (!units || units.length === 0) {
      if (window.Statistics && typeof window.Statistics.getWeaknessProfile === 'function') {
        units = window.Statistics.getWeaknessProfile(3).map(item => item.unit);
      }
    }
    if (!units || units.length === 0) units = ['th', 'er', 'in'];
    const common = Array.isArray(window.COMMON_WORDS) ? window.COMMON_WORDS : [];
    const advanced = Array.isArray(window.ADVANCED_WORDS) ? window.ADVANCED_WORDS : [];
    const tech = Array.isArray(window.TECH_WORDS) ? window.TECH_WORDS : [];
    const source = difficulty === 'expert' ? common.concat(advanced, tech) : common.concat(advanced, tech.slice(0, 70));
    const seen = new Set();
    const dictionary = [];
    source.forEach(word => {
      const clean = String(word || '').toLowerCase().trim();
      if (!/^[a-z]{3,}$/.test(clean) || seen.has(clean)) return;
      seen.add(clean);
      dictionary.push(clean);
    });
    if (dictionary.length === 0) {
      return ['the', 'quick', 'brown', 'fox', 'jumps', 'over', 'the', 'lazy', 'dog'];
    }

    const scoreWord = (word) => {
      let score = 0;
      units.forEach(unit => {
        const u = String(unit).toLowerCase();
        if (!u) return;
        if (u.length === 1) {
          const occurrences = word.split(u).length - 1;
          if (occurrences > 0) score += 1 + (occurrences - 1) * 0.25;
        } else if (word.includes(u)) {
          score += 3 + u.length;
          if (word.startsWith(u)) score += 0.5;
        }
      });
      return score;
    };

    const scored = dictionary
      .map(word => ({ word, score: scoreWord(word) }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    const pool = scored.slice(0, 90).map(item => item.word);
    if (pool.length < 24) {
      const extra = dictionary
        .filter(word => !pool.includes(word))
        .sort(() => Math.random() - 0.5)
        .slice(0, 24 - pool.length);
      pool.push(...extra);
    }

    const count = 30;
    const result = [];
    units.slice(0, 3).forEach(unit => {
      const u = String(unit).toLowerCase();
      const match = scored.find(item => item.word.includes(u));
      if (match) result.push(match.word);
    });
    while (result.length < count) {
      result.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    for (let j = result.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [result[j], result[k]] = [result[k], result[j]];
    }
    return result.slice(0, count);
  }

  // Quote mode with optional topic filter
  if (mode === 'quote') {
    const allQuotes = window.QUOTES || {};
    const byLength = allQuotes[quoteOption] || allQuotes.medium || [];
    let pool = byLength;
    if (quoteTopic && quoteTopic !== 'all' && allQuotes.topics && Array.isArray(allQuotes.topics[quoteTopic])) {
      const topicPool = allQuotes.topics[quoteTopic];
      const lengthMatched = topicPool.filter(q => byLength.some(b => b.text === q.text));
      if (lengthMatched.length > 0) {
        pool = lengthMatched;
      } else {
        const heuristic = topicPool.filter(q => {
          const len = String(q.text || '').length;
          if (quoteOption === 'short') return len < 60;
          if (quoteOption === 'medium') return len >= 60 && len < 120;
          return len >= 120;
        });
        pool = heuristic.length > 0 ? heuristic : topicPool;
      }
    }
    if (pool.length > 0) {
      const selected = pool[Math.floor(Math.random() * pool.length)];
      return {
        words: selected.text.trim().split(/\s+/).filter(Boolean),
        author: selected.author || ''
      };
    }
    return { words: ['simplicity', 'is', 'the', 'prerequisite', 'for', 'reliability.'], author: '' };
  }

  // Exam mode: formal passages modelled on Indian competitive typing exams
  if (mode === 'exam') {
    const passages = Array.isArray(window.EXAM_PASSAGES) ? window.EXAM_PASSAGES : [];
    let categoryPassages = passages.filter(p => p && p.category === examCategory && typeof p.text === 'string' && p.text.trim());
    if (categoryPassages.length === 0) categoryPassages = passages.filter(p => p && typeof p.text === 'string' && p.text.trim());
    if (categoryPassages.length > 0) {
      const minutes = parseInt(examOption, 10) || 5;
      const targetWpm = parseInt(examTarget, 10) || 35;
      const targetCount = Math.max(minutes * Math.max(targetWpm + 15, 45), 120);
      const passage = categoryPassages[Math.floor(Math.random() * categoryPassages.length)];
      const baseWords = passage.text.trim().split(/\s+/).filter(Boolean);
      const words = [];
      let index = 0;
      while (words.length < targetCount) {
        words.push(baseWords[index % baseWords.length]);
        index++;
      }
      return {
        words,
        author: '',
        title: passage.title,
        benchmark35: passage.benchmark35 || '35 WPM · 175 words in 5 min',
        benchmark40: passage.benchmark40 || '40 WPM · 200 words in 5 min',
        examPassageTitle: passage.title
      };
    }
  }

  const baseDictionary = getPackDictionary(wordPack, difficulty);

  // Exam fallback categories (SSC / Banking / Court / Data Entry) use domain-flavoured pools
  const EXAM_WORD_BANKS = {
    banking: ['account', 'balance', 'credit', 'debit', 'ledger', 'interest', 'deposit', 'loan', 'branch', 'cheque', 'transfer', 'statement', 'finance', 'customer', 'transaction', 'budget', 'savings', 'payment', 'audit', 'receipt'],
    court: ['court', 'order', 'judgment', 'appeal', 'petition', 'evidence', 'witness', 'counsel', 'statute', 'clause', 'hearing', 'verdict', 'legal', 'justice', 'tribunal', 'affidavit', 'plaintiff', 'defendant', 'record', 'notice'],
    'data-entry': ['entry', 'record', 'sheet', 'column', 'form', 'field', 'serial', 'address', 'total', 'amount', 'code', 'verify', 'upload', 'batch', 'index', 'format', 'report', 'status', 'detail', 'database']
  };
  let dictionary = baseDictionary;
  if (mode === 'exam' && Array.isArray(EXAM_WORD_BANKS[examCategory])) {
    dictionary = baseDictionary.concat(EXAM_WORD_BANKS[examCategory]);
  }

  // Practice mode: drill weak words or a random untimed stream
  if (mode === 'practice') {
    const mistypes = (window.Statistics && window.Statistics.getMistypes)
      ? window.Statistics.getMistypes()
      : {};
    const topKeys = Object.entries(mistypes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(entry => entry[0]);

    let pool = dictionary;
    if (practiceOption !== 'zen' && topKeys.length > 0) {
      const filtered = dictionary.filter(word => topKeys.some(key => word.includes(key)));
      if (filtered.length >= 12) pool = filtered;
    }

    const count = practiceOption === 'zen' ? 50 : 30;
    const result = [];
    for (let i = 0; i < count; i++) {
      result.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return result;
  }

  // Time mode generates a generous pool; words mode uses the exact count
  let targetCount;
  if (mode === 'words') {
    targetCount = parseInt(wordOption, 10) || 50;
  } else if (mode === 'exam') {
    const minutes = parseInt(examOption, 10) || 5;
    targetCount = Math.max(minutes * 60 * 4, 120);
  } else {
    const seconds = parseInt(timeOption, 10) || 30;
    targetCount = Math.max(Math.round(seconds * 4), 70);
  }

  const punctuationMarks = [',', '.', '!', '?', ';', ':'];
  const result = [];
  let capitalizeNext = punctuation;

  for (let i = 0; i < targetCount; i++) {
    if (numbers && Math.random() < 0.15) {
      const r = Math.random();
      let num;
      if (r < 0.4) num = Math.floor(Math.random() * 90) + 10;
      else if (r < 0.75) num = Math.floor(Math.random() * 900) + 100;
      else num = Math.floor(Math.random() * 9000) + 1000;
      result.push(String(num));
      capitalizeNext = false;
      continue;
    }

    let word = dictionary[Math.floor(Math.random() * dictionary.length)].toLowerCase();

    if (punctuation) {
      if (capitalizeNext) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
        capitalizeNext = false;
      }

      if (i > 0 && Math.random() < 0.22) {
        const mark = punctuationMarks[Math.floor(Math.random() * punctuationMarks.length)];
        word += mark;
        if (mark === '.' || mark === '!' || mark === '?') {
          capitalizeNext = true;
        }
      }
    }

    result.push(word);
  }

  // Guarantee modifiers appear when the user explicitly enabled them
  if (numbers && !result.some(word => /^[0-9]+$/.test(word)) && result.length > 4) {
    result[4] = String(Math.floor(Math.random() * 900) + 100);
  }
  if (punctuation && !result.some(word => /[,.!?;:]/.test(word)) && result.length > 2) {
    result[1] = result[1].replace(/[,.!?;:]$/, '') + '.';
    result[2] = result[2].charAt(0).toUpperCase() + result[2].slice(1);
  }

  return result;
}

if (typeof window !== 'undefined') {
  window.WordGenerator = {
    generate: generateWords,
    getPackDictionary
  };
}
