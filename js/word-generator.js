/**
 * Word Generator — produces word streams for time, words, quote, custom,
 * and practice modes with optional punctuation and numbers.
 */

function generateWords(options = {}) {
  const {
    mode = 'time',
    timeOption = 30,
    wordOption = 50,
    quoteOption = 'medium',
    practiceOption = 'weak words',
    punctuation = false,
    numbers = false,
    difficulty = 'normal',
    customText = ''
  } = options;

  // Custom text mode
  if (mode === 'custom') {
    if (typeof customText === 'string' && customText.trim().length > 0) {
      return customText.trim().split(/\s+/).filter(Boolean);
    }
    return ['the', 'quick', 'brown', 'fox', 'jumps', 'over', 'the', 'lazy', 'dog'];
  }

  // Quote mode
  if (mode === 'quote') {
    const pool = (window.QUOTES && window.QUOTES[quoteOption]) ||
      (window.QUOTES && window.QUOTES.medium) || [];
    if (pool.length > 0) {
      const selected = pool[Math.floor(Math.random() * pool.length)];
      return {
        words: selected.text.trim().split(/\s+/).filter(Boolean),
        author: selected.author || ''
      };
    }
    return { words: ['simplicity', 'is', 'the', 'prerequisite', 'for', 'reliability.'], author: '' };
  }

  const dictionary = (difficulty === 'expert' && window.ADVANCED_WORDS)
    ? window.ADVANCED_WORDS
    : (window.COMMON_WORDS || ['the', 'quick', 'brown', 'fox', 'jumps', 'over', 'the', 'lazy', 'dog']);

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
    generate: generateWords
  };
}
