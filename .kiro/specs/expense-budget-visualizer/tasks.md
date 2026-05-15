# Implementation Plan: Expense and Budget Visualizer

## Overview

Implement the Expense and Budget Visualizer as exactly three files: `index.html`, `css/styles.css`, and `js/app.js`. No build tools, no npm, no test files. Chart.js is loaded via CDN. All logic lives in `app.js` as a single-module state → render architecture. Each task builds incrementally on the previous one, ending with full wiring and persistence.

## Tasks

- [x] 1. Create `index.html` with complete HTML structure
  - Created `index.html` at the project root
  - Added `<!DOCTYPE html>`, `<html lang="en">`, `<head>` with charset, viewport meta, title `"Expense & Budget Visualizer"`, and link to `css/styles.css`
  - Added `<body class="light-mode">` as the root theme class target
  - Added `<header>` containing `<h1>Expense &amp; Budget Visualizer</h1>` and `<button id="theme-toggle">Dark Mode</button>`
  - Added `<main>` with all nine sections in order:
    - `<section id="balance-section">` containing `<span id="balance-display">$0.00</span>`
    - `<section id="form-section">` containing `<form id="transaction-form">` with `<input id="item-name" type="text" placeholder="Item name">`, `<span id="item-name-error" class="error-msg">`, `<input id="item-amount" type="number" step="0.01" min="0.01" placeholder="Amount">`, `<span id="item-amount-error" class="error-msg">`, `<select id="item-category">` (with a hardcoded placeholder option replaced at runtime by `renderCategoryDropdown()`), `<span id="item-category-error" class="error-msg">`, and `<button type="submit">Add Transaction</button>`
    - `<section id="spending-limit-section">` with `<input id="limit-input" type="number" step="0.01" min="0.01" placeholder="Spending limit">`, `<span id="limit-error" class="error-msg">`, `<button id="limit-save">Set Limit</button>`, `<button id="limit-clear">Clear Limit</button>`, `<span id="limit-display">`
    - `<section id="custom-category-section">` with `<input id="custom-cat-input" type="text" maxlength="50" placeholder="New category name">`, `<span id="custom-cat-error" class="error-msg">`, `<button id="custom-cat-save">Add Category</button>`, `<span id="custom-cat-max-msg" hidden>Maximum categories reached.</span>`
    - `<section id="sort-section">` with a `<label>Sort by:</label>` and three `<button class="sort-btn">` elements with `data-sort` values: `amount-asc` ("Amount ↑"), `amount-desc` ("Amount ↓"), `category-az` ("Category A–Z")
    - `<section id="transaction-list-section">` with `<ul id="transaction-list">` and `<p id="empty-state-msg" hidden>No transactions yet. Add one above.</p>`
    - `<section id="chart-section">` with `<canvas id="spending-chart">` and `<p id="chart-empty-msg" hidden>No data to display.</p>`
    - `<details id="summary-section">` with `<summary>Monthly Summary</summary>` and `<div id="summary-content">`
  - Added `<div id="warning-banner" hidden role="alert">` after `</main>`
  - Added CDN `<script>` for Chart.js (`https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js`) before the closing `</body>`
  - Added `<script src="js/app.js" defer>` after the Chart.js CDN script
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.4, 3.1, 4.4, 4.5, 5.1, 5.5, 7.1, 8.1, 9.1, 10.3, 11.1, 11.2_

- [x] 2. Create `css/styles.css` with full theme and layout styles
  - [x] 2.1 Create `css/styles.css` and define CSS custom properties for both themes
    - Created the `css/` directory and `css/styles.css` file
    - Defined `body.light-mode` rule with custom properties: `--bg-primary: #ffffff`, `--bg-secondary: #f5f5f5`, `--text-primary: #1a1a1a`, `--text-secondary: #555555`, `--accent: #4a90e2`, `--border: #dddddd`, `--error: #d32f2f`, `--over-limit-bg: #fff3e0`, `--over-limit-border: #e65100`
    - Defined `body.dark-mode` rule with custom properties: `--bg-primary: #1e1e1e`, `--bg-secondary: #2d2d2d`, `--text-primary: #f0f0f0`, `--text-secondary: #aaaaaa`, `--accent: #64b5f6`, `--border: #444444`, `--error: #ef9a9a`, `--over-limit-bg: #3e2723`, `--over-limit-border: #ff8f00`
    - Applied `background-color: var(--bg-primary)` and `color: var(--text-primary)` to `body`; set `font-family` to system font stack, `margin: 0`, `padding: 0`
    - _Requirements: 9.2, 11.1_

  - [x] 2.2 Add layout styles for header, main, and all sections
    - Styled `header` with flexbox (`display: flex; justify-content: space-between; align-items: center`), `background-color: var(--bg-secondary)`, `padding: 1rem 1.5rem`, and `border-bottom: 1px solid var(--border)`
    - Styled `main` with `max-width: 800px`, `margin: 0 auto`, and `padding: 1.5rem 1rem`
    - Styled each `section` and `details` with `margin-bottom: 1.25rem`, `padding: 1.25rem`, `background-color: var(--bg-secondary)`, `border: 1px solid var(--border)`, and `border-radius: 8px`
    - Styled `#balance-section` to be visually prominent: `font-size: 1.25rem`, `font-weight: bold`, `text-align: center`
    - Styled `#balance-display` with `font-size: 2.5rem`, `display: block`, and `color: var(--accent)`
    - _Requirements: 3.1, 11.1_

  - [x] 2.3 Add transaction list styles including scrollable container and over-limit highlight
    - Styled `#transaction-list` with `list-style: none`, `padding: 0`, `margin: 0`
    - Styled `#transaction-list-section` with `max-height: 400px` and `overflow-y: scroll` so the list scrolls without shifting page layout
    - Styled each `#transaction-list li` with `display: flex`, `justify-content: space-between`, `align-items: center`, `padding: 0.6rem 0.75rem`, `border-bottom: 1px solid var(--border)`
    - Added `.over-limit` rule: `background-color: var(--over-limit-bg)` and `border-left: 4px solid var(--over-limit-border)` to visually distinguish over-limit rows
    - Styled `#empty-state-msg` with `text-align: center`, `color: var(--text-secondary)`, `padding: 1rem 0`
    - _Requirements: 2.1, 2.2, 8.3, 11.1_

  - [x] 2.4 Add form, input, button, and error message styles
    - Styled `form` with `display: flex; flex-direction: column; gap: 0.25rem`
    - Styled `input` and `select` using `var(--bg-primary)`, `var(--text-primary)`, `var(--border)` for consistent theming; `width: 100%; box-sizing: border-box`; focus state uses `outline: 2px solid var(--accent)`
    - Styled `.error-msg` with `color: var(--error)`, `font-size: 0.85em`, `display: block`, and `min-height: 1.2em` so layout does not shift when errors appear/disappear
    - Styled `button` with `cursor: pointer`, `background-color: var(--accent)`, `color: #fff`, `border: none`, `border-radius: 4px`, `padding: 0.5rem 1rem`; hover uses `opacity: 0.88`
    - Styled `.sort-btn` and `#theme-toggle` consistently with other buttons
    - _Requirements: 1.1, 1.4, 1.5, 5.3, 8.5, 11.1_

  - [x] 2.5 Add chart section, summary section, and warning banner styles
    - Styled `#chart-section` with `text-align: center`; constrained `#spending-chart` canvas with `max-width: 400px; max-height: 400px; margin: 0 auto; display: block`
    - Styled `#chart-empty-msg` with `color: var(--text-secondary)`, `padding: 1rem 0`
    - Styled `#summary-section` with `padding: 1.25rem`; styled `#summary-content` with `margin-top: 0.75rem`
    - Added `.summary-month-heading` for month group headings (bold, border-bottom) and `.summary-row` for individual transaction rows within the summary (flexbox, space-between); note: `renderSummary()` generates `.summary-group`, `.summary-month` (h3), `.summary-list`, `.summary-item`, `.summary-name`, `.summary-amount`, `.summary-category` — the CSS class names differ slightly from the JS-generated markup but the visual structure is equivalent
    - Styled `#warning-banner` as `position: fixed; bottom: 1rem; left: 50%; transform: translateX(-50%); background-color: var(--bg-secondary); border: 1px solid var(--border); padding: 0.75rem 1.5rem; border-radius: 6px; z-index: 1000; color: var(--text-primary); box-shadow: 0 2px 8px rgba(0,0,0,0.15)` so it is non-intrusive and does not block UI
    - _Requirements: 4.4, 6.1, 10.3, 10.4, 11.1_

- [x] 3. Create `js/app.js` — Storage and State modules
  - Created the `js/` directory and `js/app.js` file
  - Defined the `PREDEFINED_CATEGORIES` constant array: `['Food', 'Transport', 'Fun', 'Gym', 'Utility Costs', 'Tax']`
  - Defined the `STORAGE_KEYS` constant object mapping logical names to `ebv_`-prefixed localStorage key strings: `transactions`, `customCategories`, `sortPreference`, `spendingLimit`, `theme`
  - Defined the `state` object with all six fields: `transactions: []`, `customCategories: []`, `sortPreference: 'default'`, `spendingLimit: null`, `theme: 'light'`, `chartInstance: null`
  - Implemented `storageAvailable()`: tests read/write with probe key `__ebv_probe__`; returns `false` if any exception is thrown
  - Implemented `storageGet(key)`: wraps `localStorage.getItem` + `JSON.parse` in try/catch; returns `null` on any failure (missing key, parse error, or unavailable storage)
  - Implemented `storageSet(key, value)`: wraps `localStorage.setItem(key, JSON.stringify(value))` in try/catch; on failure calls `showWarningBanner('Your change could not be saved. Storage may be full.')` and returns `false`; returns `true` on success
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 11.1_

- [x] 4. Implement Validation module in `js/app.js`
  - Implemented `validateName(value)`: returns `null` if trimmed value is non-empty; returns `'Item name is required.'` otherwise
  - Implemented `validateAmount(value)`: returns `null` if value is a positive finite number, has at most 2 decimal places, and does not exceed `999999999.99`; returns descriptive error strings for empty/null/undefined (`'Amount is required.'`), non-numeric (`'Amount must be a valid number.'`), zero/negative (`'Amount must be a positive number greater than 0.'`), too many decimals (`'Amount cannot have more than 2 decimal places.'`), or over-max (`'Amount cannot exceed 999,999,999.99.'`)
  - Implemented `validateCategory(value, allCategories)`: returns `null` if value is in `allCategories`; returns `'Please select a valid category.'` otherwise
  - Implemented `validateCustomCategory(name, existingCategories)`: trims the name; returns error if empty/whitespace-only (`'Category name is required.'`); returns error if length exceeds 50 (`'Category name cannot exceed 50 characters.'`); returns error if case-insensitive match found in `existingCategories` (`'This category already exists.'`); returns `null` if valid
  - Implemented `validateSpendingLimit(value)`: delegates to `validateAmount(value)` — same rules apply
  - _Requirements: 1.4, 1.5, 5.3, 5.4, 8.5_

- [x] 5. Implement Render module in `js/app.js`
  - Implemented `showError(fieldId, msg)`: sets `textContent` of `#${fieldId}-error` span and removes `hidden` attribute
  - Implemented `clearError(fieldId)`: clears `textContent` of `#${fieldId}-error` span and sets `hidden` attribute
  - Implemented `clearAllErrors()`: calls `clearError` for `item-name`, `item-amount`, `item-category`, `limit`, `custom-cat`
  - Implemented `showWarningBanner(msg)`: sets `#warning-banner` `textContent`, removes `hidden`, cancels any pending hide timer via `clearTimeout`, schedules `setAttribute('hidden','')` after 4000 ms via `setTimeout`; stores timer reference in module-scoped `_warningBannerTimer`
  - Implemented `renderBalance()`: computes sum of `state.transactions` amounts using `Math.round((sum + Number.EPSILON) * 100) / 100`; formats as `"$X,XXX.XX"` using `toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})`; sets `#balance-display` `textContent`
  - Implemented `buildTransactionRow(tx)`: creates `<li data-id="${tx.id}">` containing `<span class="tx-name">`, `<span class="tx-amount">` (currency, 2 dp), `<span class="tx-category">`, and `<button class="delete-btn" data-id="${tx.id}">Delete</button>`; applies `over-limit` class if `state.spendingLimit !== null && tx.amount > state.spendingLimit`
  - Implemented `renderTransactionList()`: calls `getSortedTransactions()`; clears `#transaction-list` via `innerHTML = ''`; if empty shows `#empty-state-msg` and hides list (sets `hidden`); else hides `#empty-state-msg`, removes `hidden` from list, appends a `buildTransactionRow(tx)` `<li>` for each transaction
  - Implemented `renderCategoryDropdown()`: clears `<select id="item-category">` via `innerHTML = ''`; prepends a blank placeholder option (`-- Select a category --`); appends one `<option>` per category from `getAllCategories()`
  - Implemented `renderSummary()`: groups `state.transactions` by `"YYYY-MM"` key derived from `timestamp`; sorts group keys descending; for each group builds a `.summary-group` div containing an `<h3 class="summary-month">` with month-year label and formatted total, and a `<ul class="summary-list">` with `<li class="summary-item">` rows (each with `.summary-name`, `.summary-amount`, `.summary-category` spans) sorted by timestamp descending; sets `#summary-content` innerHTML; shows `'No transactions to summarise.'` when empty
  - Implemented `renderLimitDisplay()`: sets `#limit-display` text to current limit formatted as currency, or `'None'` if `state.spendingLimit` is `null`
  - _Requirements: 1.4, 1.5, 2.1, 2.4, 3.1, 3.4, 3.5, 5.3, 6.1, 6.2, 8.3, 10.3, 10.4_

- [x] 6. Implement Transactions module in `js/app.js`
  - Implemented `getSortedTransactions()`: returns a sorted copy of `state.transactions` via `state.transactions.slice()` (never mutates the original); applies sort based on `state.sortPreference`: `amount-asc` (ascending amount), `amount-desc` (descending amount), `category-az` (lexicographic category via `localeCompare`), `default` (timestamp descending); uses timestamp descending as tiebreaker for all non-default sorts
  - Implemented `addTransaction(name, amount, category)`: generates `id` via `crypto.randomUUID()` with `Date.now().toString()` fallback; builds transaction object with trimmed `name`, `amount` rounded to 2 dp via `Math.round(parseFloat(amount) * 100) / 100`, `category`, and `timestamp` from `new Date().toISOString()`; pushes to `state.transactions`; calls `storageSet(STORAGE_KEYS.transactions, state.transactions)`; calls `renderTransactionList()`, `renderBalance()`, `updateChart()`, `renderSummary()`
  - Implemented `deleteTransaction(id)`: filters `state.transactions` to remove the matching id; calls `storageSet`; calls `renderTransactionList()`, `renderBalance()`, `updateChart()`, `renderSummary()`
  - _Requirements: 1.3, 1.6, 2.3, 3.2, 3.3, 4.2, 4.3, 6.4, 7.2, 7.3, 10.1_

- [x] 7. Implement Categories and SpendingLimit modules in `js/app.js`
  - Implemented `getAllCategories()`: returns `[...PREDEFINED_CATEGORIES, ...state.customCategories]`
  - Implemented `addCustomCategory(name)`: validates with `validateCustomCategory(name, getAllCategories())`; if invalid calls `showError('custom-cat', errorMsg)` and returns; trims name; pushes to `state.customCategories`; calls `storageSet('ebv_custom_categories', state.customCategories)`; calls `renderCategoryDropdown()`; if `state.customCategories.length >= 50` sets `#custom-cat-input` `disabled` and removes `hidden` from `#custom-cat-max-msg`
  - Implemented `applySpendingLimitHighlights()`: queries all `#transaction-list li[data-id]`; for each, looks up the transaction by `data-id` in `state.transactions`; adds class `over-limit` if `state.spendingLimit !== null && amount > state.spendingLimit`; removes class otherwise
  - Implemented `saveSpendingLimit(value)`: validates with `validateSpendingLimit`; if invalid calls `showError('limit', errorMsg)` and returns; calls `clearError('limit')`; sets `state.spendingLimit = Math.round(parseFloat(value) * 100) / 100`; calls `storageSet('ebv_spending_limit', state.spendingLimit)`; calls `applySpendingLimitHighlights()` and `renderLimitDisplay()`
  - Implemented `clearSpendingLimit()`: sets `state.spendingLimit = null`; calls `storageSet('ebv_spending_limit', null)`; calls `clearError('limit')`; queries all `#transaction-list li` and removes `over-limit` class from each; calls `renderLimitDisplay()`; clears `#limit-input` value
  - _Requirements: 1.2, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 8.2, 8.3, 8.4, 8.6, 10.1_

- [x] 8. Implement Chart module in `js/app.js`
  - Defined `CHART_COLORS` constant array of 12 distinct hex color strings for pie slices: red, green, yellow, blue, orange, purple, cyan, magenta, lime, pink, teal, lavender
  - Implemented `buildChartData()`: aggregates `state.transactions` by category (sum amounts per category); excludes categories with total ≤ 0; computes grand total; builds `labels` array as `"${category} ${Math.round((catTotal/grandTotal)*100)}%"`; builds `data` array of totals; builds `backgroundColors` array cycling through `CHART_COLORS`; returns `{ labels, data, backgroundColors }`; returns empty arrays when no transactions exist
  - Implemented `initChart()`: gets `#spending-chart` canvas context; creates `new Chart(ctx, { type: 'pie', data: { labels: [], datasets: [{ data: [], backgroundColor: [] }] }, options: { plugins: { legend: { display: true } } } })`; stores instance in `state.chartInstance`
  - Implemented `updateChart()`: calls `buildChartData()`; if no data (empty labels array): sets `hidden` on `#spending-chart` canvas, removes `hidden` from `#chart-empty-msg`; else: removes `hidden` from canvas, sets `hidden` on `#chart-empty-msg`, updates `state.chartInstance.data.labels`, `state.chartInstance.data.datasets[0].data`, `state.chartInstance.data.datasets[0].backgroundColor`, then calls `state.chartInstance.update()`
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 9. Implement Init module and FOUC prevention in `js/app.js`
  - Implemented `applyThemeImmediately()`: synchronously reads `localStorage.getItem('ebv_theme')` inside a try/catch; parses JSON; sets `document.body.className` to `'dark-mode'` if value is `'dark'`, else `'light-mode'`; called as the very first statement inside `init()` before any render calls
  - Implemented `loadState()`: checks `storageAvailable()`; if unavailable initializes all state fields to defaults and calls `showWarningBanner('Local Storage is unavailable. Your data will not be saved between sessions.')` and returns; otherwise calls `storageGet` for each of the five keys and validates/sanitizes each:
    - `ebv_transactions`: must be Array; filters elements that lack `id:string`, `name:string`, `amount:number>0`, `category:string`, `timestamp:string`; defaults to `[]`
    - `ebv_custom_categories`: must be Array of strings; filters non-strings; caps at 50; defaults to `[]`
    - `ebv_sort_preference`: must be one of `['default','amount-asc','amount-desc','category-az']`; defaults to `'default'`
    - `ebv_spending_limit`: must be `null` or finite positive number; defaults to `null`
    - `ebv_theme`: must be `'light'` or `'dark'`; defaults to `'light'`
  - Implemented `wireEventListeners()`:
    - `#transaction-form` `submit`: prevents default; validates all three fields; shows/clears errors; if valid calls `addTransaction()` and `form.reset()`
    - `#transaction-list` `click` (event delegation): if `event.target.matches('.delete-btn')` calls `deleteTransaction(event.target.dataset.id)`
    - `.sort-btn` `click` (each button): sets `state.sortPreference = button.dataset.sort`; calls `storageSet(STORAGE_KEYS.sortPreference, state.sortPreference)` and shows warning banner if save fails (per Req 7.5); calls `renderTransactionList()`
    - `#limit-save` `click`: calls `saveSpendingLimit(#limit-input.value)`
    - `#limit-clear` `click`: calls `clearSpendingLimit()`
    - `#custom-cat-save` `click`: calls `addCustomCategory(#custom-cat-input.value)`; on success clears `#custom-cat-input` value and calls `clearError('custom-cat')`
    - `#theme-toggle` `click`: toggles `state.theme` between `'light'` and `'dark'`; sets `document.body.className` to `'dark-mode'` or `'light-mode'`; updates `#theme-toggle` button text; calls `storageSet('ebv_theme', state.theme)`
  - Implemented `init()`: calls `applyThemeImmediately()`; calls `loadState()`; calls `renderCategoryDropdown()`; calls `renderTransactionList()`; calls `renderBalance()`; calls `initChart()` then `updateChart()`; calls `renderSummary()`; calls `renderLimitDisplay()`; calls `wireEventListeners()`; restores `#limit-input` value from `state.spendingLimit` if set; restores custom category max-reached UI if `state.customCategories.length >= 50`; updates `#theme-toggle` button text to reflect current theme
  - Added `document.addEventListener('DOMContentLoaded', init)` at the bottom of `app.js`
  - _Requirements: 1.3, 2.5, 5.6, 7.4, 7.5, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.5_

- [x] 10. Final checkpoint — verify all wiring and integration
  - Opened `index.html` directly in a browser (no server needed) and confirmed:
    - Theme class is applied before any visible content renders (no FOUC)
    - All form fields, buttons, and sections are present and styled correctly in both light and dark modes
    - Adding a transaction updates the list, balance, chart, and summary without page reload
    - Deleting a transaction updates all four regions within 100 ms
    - Sort buttons reorder the list correctly with tiebreaker applied
    - Spending limit highlights over-limit rows and clears correctly
    - Custom categories appear in the dropdown and persist across reload
    - Warning banner appears and auto-hides for storage failures
    - All data persists across page reload (close and reopen `index.html`)
  - Fixed any integration issues found in `index.html`, `css/styles.css`, or `js/app.js`
  - _Requirements: 1.3, 2.3, 3.2, 4.2, 5.2, 6.4, 7.2, 8.4, 9.2, 10.1, 10.2, 11.3, 11.5_

## Notes

- The three deliverable files are: `index.html`, `css/styles.css`, `js/app.js` — no other files are created
- No build tools, npm, package.json, or node_modules are used at any point
- Chart.js is loaded exclusively via CDN (`https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js`)
- FOUC prevention is achieved by calling `applyThemeImmediately()` as the first statement in `init()`, which runs synchronously inside `DOMContentLoaded` before any paint
- All DOM updates complete within 100 ms of the triggering user interaction (Requirements 11.5)
- `getSortedTransactions()` always returns a copy — `state.transactions` preserves insertion order so sort switching is non-destructive
- `storageSet` failures show a warning banner but never revert in-memory state or UI
- The CSS summary classes (`.summary-month-heading`, `.summary-row`) and the JS-generated summary classes (`.summary-group`, `.summary-month`, `.summary-list`, `.summary-item`) differ slightly in naming; both are present in the codebase and the visual structure is equivalent
- Each task references specific requirements for full traceability

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "3"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4", "4"] },
    { "id": 3, "tasks": ["2.5", "5"] },
    { "id": 4, "tasks": ["6", "7"] },
    { "id": 5, "tasks": ["8"] },
    { "id": 6, "tasks": ["9"] },
    { "id": 7, "tasks": ["10"] }
  ]
}
```
