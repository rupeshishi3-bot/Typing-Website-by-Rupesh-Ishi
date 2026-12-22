# Rupesh Ishi Typing

A fast, minimalist, Monkeytype-inspired typing test platform built with pure HTML5, CSS3, and vanilla JavaScript. Everything runs client-side and saves settings, results, and personal bests in `localStorage`.

## Features

- **Single-page app with clean view switching**: only one of `test`, `results`, `stats`, or `settings` is visible at a time. Modals are fully hidden until opened.
- **Core typing engine**:
  - Character-by-character validation: correct letters use the text color, wrong letters use error red, extra letters use dark red, missed letters are marked.
  - Smooth blinking caret that glides between characters (with optional non-smooth mode).
  - `Backspace` for single characters and `Ctrl/Cmd + Backspace` to delete whole words.
  - Auto-scrolling three-line word viewport that keeps the active line in view without page jumps.
  - Timer starts automatically on the first keypress; live WPM and accuracy update as you type.
  - Caps Lock warning banner and click-to-focus overlay.
- **Modes and modifiers**:
  - Modes: `time` (15, 30, 60, 120), `words` (10, 25, 50, 100), `quote` (short, medium, long), and `custom` text.
  - Modifiers: `@ punctuation` and `# numbers`.
- **Keyboard shortcuts**:
  - `Tab` then `Enter`: restart the test instantly.
  - `Esc` or `Ctrl+Shift+P`: open/close the command line palette (themes, modes, toggles, navigation, data reset).
- **Themes**: Serika Dark (default), Dracula, Nord, Matrix, Catppuccin, Light, Gruvbox, and Carbon. Switch from the footer, Settings, or the command palette.
- **Results screen**:
  - WPM, raw WPM, accuracy, consistency, character breakdown (correct/incorrect/extra/missed), test type, and time.
  - All-Time Personal Best badge, plus `Next Test`, `Repeat`, and `Practice Missed Words`.
  - Canvas WPM-over-time chart.
- **Stats**: overview cards, personal bests, WPM progress chart, recent test history, and mistyped-key counts.
- **Settings**: theme grid, monospace font family, font size, caret style, smooth caret, live stats, sound, focus mode, confidence mode, freedom mode, stop-on-error, export/import settings JSON, and clear data.
- **Mobile-friendly**: tapping the typing area focuses an invisible input to summon the Android/iOS virtual keyboard; responsive layout for small screens.

## Files

- `index.html` — single-page shell for all views and modals
- `css/themes.css` — theme palettes and CSS variables
- `css/style.css` — layout, typing box, caret, results, stats, settings, modals
- `css/responsive.css` — mobile and small-screen adjustments
- `js/settings.js` — settings storage and theme application
- `js/word-generator.js` — word, quote, custom, and practice text generation
- `js/statistics.js` — localStorage history, personal bests, mistypes, canvas charts
- `js/typing-engine.js` — typing validation, caret, scrolling, timers, input handling
- `js/app.js` — routing, config bar, command palette, results, stats, settings views
- `data/words.js` — word lists and quotes
- `stats.html` / `settings.html` — redirects into the SPA views for backwards compatibility
- `server.js` — optional Express static server (port `8080` by default)
- `tests/stage3_scenarios.js` — engine and generator test harness

## Run

Any static server works. For example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

With Node and Express installed:

```bash
npm install
npm start
```

## Test

```bash
npm test
```
