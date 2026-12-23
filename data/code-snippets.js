/**
 * Real-world coding snippets for the Developer Code typing mode.
 * Lines use 2-space indentation and stay short for mobile viewports.
 */

const CODE_SNIPPETS = {
  javascript: [
    {
      title: 'debounce',
      code: [
        'const debounce = (fn, delay = 300) => {',
        '  let timerId = null;',
        '  return (...args) => {',
        '    clearTimeout(timerId);',
        '    timerId = setTimeout(() => fn(...args), delay);',
        '  };',
        '};'
      ].join('\n')
    },
    {
      title: 'groupBy',
      code: [
        'const groupBy = (items, keyFn) => {',
        '  return items.reduce((acc, item) => {',
        '    const key = keyFn(item);',
        '    acc[key] = acc[key] || [];',
        '    acc[key].push(item);',
        '    return acc;',
        '  }, {});',
        '};'
      ].join('\n')
    }
  ],
  python: [
    {
      title: 'unique words',
      code: [
        'def unique_words(text):',
        '    seen = set()',
        '    result = []',
        '    for word in text.lower().split():',
        '        if word not in seen:',
        '            seen.add(word)',
        '            result.append(word)',
        '    return result'
      ].join('\n')
    },
    {
      title: 'fibonacci',
      code: [
        'def fibonacci(n):',
        '    a, b = 0, 1',
        '    for _ in range(n):',
        '        yield a',
        '        a, b = b, a + b'
      ].join('\n')
    }
  ],
  html: [
    {
      title: 'card markup',
      code: [
        '<article class="card">',
        '  <h2 class="title">Daily Notes</h2>',
        '  <p class="text">Practice makes progress.</p>',
        '  <button class="btn" type="button">Save</button>',
        '</article>'
      ].join('\n')
    },
    {
      title: 'simple form',
      code: [
        '<form class="login" method="post">',
        '  <label for="email">Email</label>',
        '  <input id="email" name="email" type="email">',
        '  <button type="submit">Sign in</button>',
        '</form>'
      ].join('\n')
    },
    {
      title: 'card css',
      code: [
        '.card {',
        '  display: flex;',
        '  flex-direction: column;',
        '  gap: 0.75rem;',
        '  padding: 1rem;',
        '  border-radius: 8px;',
        '}',
        '.card:hover {',
        '  border-color: #e2b714;',
        '}'
      ].join('\n')
    }
  ],
  cpp: [
    {
      title: 'vector sum',
      code: [
        '#include <iostream>',
        '#include <vector>',
        'int sum(const std::vector<int>& nums) {',
        '  int total = 0;',
        '  for (int n : nums) {',
        '    total += n;',
        '  }',
        '  return total;',
        '}'
      ].join('\n')
    },
    {
      title: 'max value',
      code: [
        'template <typename T>',
        'T maxValue(const std::vector<T>& items) {',
        '  T best = items[0];',
        '  for (const T& item : items) {',
        '    if (item > best) best = item;',
        '  }',
        '  return best;',
        '}'
      ].join('\n')
    }
  ]
};

if (typeof window !== 'undefined') {
  window.CODE_SNIPPETS = CODE_SNIPPETS;
}
