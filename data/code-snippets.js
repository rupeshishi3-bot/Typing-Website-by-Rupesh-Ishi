/**
 * Real-world coding snippets for the Developer Code typing mode.
 * 44 practical snippets across JavaScript, Python, HTML/CSS, C++ and SQL.
 * Lines use short indentation and stay readable on mobile viewports.
 */

const codeSnippet = (title, code) => ({ title, code });

const CODE_SNIPPETS = {
  javascript: [
    codeSnippet('debounce', `const debounce = (fn, delay = 300) => {
  let timerId = null;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
};`),
    codeSnippet('throttle', `const throttle = (fn, limit = 200) => {
  let waiting = false;
  return (...args) => {
    if (waiting) return;
    fn(...args);
    waiting = true;
    setTimeout(() => { waiting = false; }, limit);
  };
};`),
    codeSnippet('groupBy', `const groupBy = (items, keyFn) => {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
};`),
    codeSnippet('deepClone', `const deepClone = (value) => {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  const copy = Array.isArray(value) ? [] : {};
  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key]);
  }
  return copy;
};`),
    codeSnippet('flatten array', `const flatten = (items, depth = 1) => {
  return items.reduce((acc, item) => {
    if (Array.isArray(item) && depth > 0) {
      acc.push(...flatten(item, depth - 1));
    } else {
      acc.push(item);
    }
    return acc;
  }, []);
};`),
    codeSnippet('memoize', `const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};`),
    codeSnippet('useDebounce hook', `function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`),
    codeSnippet('useLocalStorage hook', `function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}`),
    codeSnippet('fetch with timeout', `async function fetchWithTimeout(url, ms = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('Request failed');
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}`),
    codeSnippet('chunk array', `const chunk = (items, size = 2) => {
  const result = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
};`)
  ],
  python: [
    codeSnippet('unique words', `def unique_words(text):
    seen = set()
    result = []
    for word in text.lower().split():
        if word not in seen:
            seen.add(word)
            result.append(word)
    return result`),
    codeSnippet('fibonacci generator', `def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b`),
    codeSnippet('word frequency', `from collections import Counter

def word_counts(text):
    words = text.lower().split()
    return Counter(words).most_common(10)`),
    codeSnippet('flatten list', `def flatten(items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result`),
    codeSnippet('binary search', `def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`),
    codeSnippet('palindrome check', `def is_palindrome(text):
    clean = "".join(ch.lower() for ch in text if ch.isalnum())
    return clean == clean[::-1]`),
    codeSnippet('chunk list', `def chunk(items, size):
    return [items[i:i + size] for i in range(0, len(items), size)]`),
    codeSnippet('prime check', `def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True`),
    codeSnippet('flatten dict', `def flatten_dict(data, prefix=""):
    result = {}
    for key, value in data.items():
        name = f"{prefix}{key}"
        if isinstance(value, dict):
            result.update(flatten_dict(value, name + "."))
        else:
            result[name] = value
    return result`)
  ],
  html: [
    codeSnippet('card markup', `<article class="card">
  <h2 class="title">Daily Notes</h2>
  <p class="text">Practice makes progress.</p>
  <button class="btn" type="button">Save</button>
</article>`),
    codeSnippet('simple form', `<form class="login" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email">
  <button type="submit">Sign in</button>
</form>`),
    codeSnippet('card css', `.card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 12px;
}
.card:hover {
  border-color: #e2b714;
}`),
    codeSnippet('responsive nav', `<nav class="nav">
  <a class="brand" href="/">Typing</a>
  <button class="menu-btn" aria-expanded="false">
    Menu
  </button>
  <ul class="nav-links">
    <li><a href="#test">Test</a></li>
    <li><a href="#stats">Stats</a></li>
  </ul>
</nav>`),
    codeSnippet('glass panel css', `.glass {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  backdrop-filter: blur(16px);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.25);
}`),
    codeSnippet('button css', `.btn-primary {
  padding: 0.65rem 1.2rem;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #f7b733, #fc4a1a);
  color: #1a1208;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease;
}
.btn-primary:hover {
  transform: translateY(-2px);
}`),
    codeSnippet('grid gallery', `<section class="gallery">
  <figure class="tile">
    <img src="one.jpg" alt="A sunny street">
  </figure>
  <figure class="tile">
    <img src="two.jpg" alt="A quiet harbor">
  </figure>
  <figure class="tile">
    <img src="three.jpg" alt="A forest path">
  </figure>
</section>`),
    codeSnippet('gallery css', `.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}
.tile img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 12px;
}`),
    codeSnippet('loading spinner css', `.spinner {
  width: 42px;
  height: 42px;
  border: 4px solid rgba(255, 255, 255, 0.2);
  border-top-color: #22d3ee;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}`)
  ],
  cpp: [
    codeSnippet('vector sum', `#include <iostream>
#include <vector>
int sum(const std::vector<int>& nums) {
  int total = 0;
  for (int n : nums) {
    total += n;
  }
  return total;
}`),
    codeSnippet('max value', `template <typename T>
T maxValue(const std::vector<T>& items) {
  T best = items[0];
  for (const T& item : items) {
    if (item > best) best = item;
  }
  return best;
}`),
    codeSnippet('reverse string', `#include <string>
#include <algorithm>
std::string reverseText(std::string text) {
  std::reverse(text.begin(), text.end());
  return text;
}`),
    codeSnippet('factorial', `long long factorial(int n) {
  long long result = 1;
  for (int i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}`),
    codeSnippet('bubble sort', `void bubbleSort(std::vector<int>& nums) {
  for (size_t i = 0; i < nums.size(); i++) {
    for (size_t j = 0; j + 1 < nums.size() - i; j++) {
      if (nums[j] > nums[j + 1]) {
        std::swap(nums[j], nums[j + 1]);
      }
    }
  }
}`),
    codeSnippet('binary search', `int binarySearch(const std::vector<int>& arr, int target) {
  int low = 0, high = arr.size() - 1;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`),
    codeSnippet('count vowels', `int countVowels(const std::string& text) {
  int count = 0;
  std::string vowels = "aeiouAEIOU";
  for (char ch : text) {
    if (vowels.find(ch) != std::string::npos) {
      count++;
    }
  }
  return count;
}`),
    codeSnippet('sort struct', `struct Student {
  std::string name;
  int score;
};
std::sort(students.begin(), students.end(),
  [](const Student& a, const Student& b) {
    return a.score > b.score;
  });`)
  ],
  sql: [
    codeSnippet('active users', `SELECT id, name, email
FROM users
WHERE is_active = 1
ORDER BY created_at DESC
LIMIT 20;`),
    codeSnippet('top customers', `SELECT c.name, SUM(o.total) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY spent DESC
LIMIT 10;`),
    codeSnippet('monthly revenue', `SELECT DATE_TRUNC('month', created_at) AS month,
       SUM(amount) AS revenue
FROM payments
WHERE status = 'paid'
GROUP BY month
ORDER BY month;`),
    codeSnippet('find duplicates', `SELECT email, COUNT(*) AS total
FROM subscribers
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY total DESC;`),
    codeSnippet('update salary', `UPDATE employees
SET salary = salary * 1.08
WHERE department = 'Engineering'
  AND hired_at < '2024-01-01';`),
    codeSnippet('join orders', `SELECT o.id, u.name, p.title, o.quantity
FROM orders o
JOIN users u ON u.id = o.user_id
JOIN products p ON p.id = o.product_id
WHERE o.status = 'shipped';`),
    codeSnippet('rank by score', `SELECT name, score,
       RANK() OVER (ORDER BY score DESC) AS position
FROM players
WHERE season = 2026;`),
    codeSnippet('create index', `CREATE INDEX idx_orders_user_date
ON orders (user_id, created_at DESC);`)
  ]
};

if (typeof window !== 'undefined') {
  window.CODE_SNIPPETS = CODE_SNIPPETS;
}
