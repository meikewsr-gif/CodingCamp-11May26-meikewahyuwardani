# Implementation Plan: Expense and Budget Visualizer

## Overview

Implement the Expense and Budget Visualizer as exactly three files: `index.html`, `css/styles.css`, and `js/app.js`. No build tools, no npm, no test files. Chart.js is loaded via CDN. All logic lives in `app.js` as a single-module state → render architecture. Each task builds incrementally on the previous one, ending with full wiring and persistence.

## Tasks

- [x] 1. Create `index.html` with complete HTML structure
  - Create `index.html` at the project root
  - Add `<!DOCTYPE html>`, `<html lang="en">`, `<head>` with charset, viewport meta, title, and link to `css/styles.css`
  - Add `<body class="light-mode">` as the root theme class target
  - Add `<header>` containing `<h1>Expense & Budget Visualizer</h1>` and `<button id="theme-toggle">`
  - Add `<main>` with all nine sections in order:
    - `<section id="balance-section">` containing `<span id="balance-display">$0.00</span>`
    - `<section id="form-section">` containing `<form id="transaction-form">` with `<input id="item-name">`, `<span id="item-name-error" class="error-msg">`, `<input id="item-amount" type="number" step="0.01" min="0.01">`, `<span id="item-amount-error" class="error-msg">`, `<select id="item-category">`, `<span id="item-category-error" class="error-msg">`, and `<button type="submit">Add Transaction</button>`
    - `<section id="spending-limit-section">` with `<input id="limit-input" type="number" step="0.01" min="0.01">`, `<span id="limit-error" class="error-msg">`, `<button id="limit-save">Set Limit</button>`, `<button id="limit-clear">Clear Limit</button>`, `<span id="limit-display">`
    - `<section id="custom-category-section">` with `<input id="custom-cat-input" type="text" maxlength="50">`, `<span id="custom-cat-error" class="error-msg">`, `<button id="custom-cat-save">Add Category</button>`, `<span id="custom-cat-max-msg" hidden>Maximum categories reached.</span>`
    - `<section id="sort-section">` with a `<label>Sort by:</label>` and three `<button class="sort-btn">` elements with `data-sort` values: `amount-asc`, `amount-desc`, `category-az`
    - `<section id="transaction-list-section">` with `<ul id="transaction-list">` and `<p id="empty-state-msg" hidden>No transactions yet. Add one above.</p>`
    - `<section id="chart-section">` with `<canvas id="spending-chart">` and `<p id="chart-empty-msg" hidden>No data to display.</p>`
    - `<details id="summary-section">` with `<summary>Monthly Summary</summary>` and `<div id="summary-content">`
  - Add `<div id="warning-banner" hidden role="alert">` after `</main>`
  - Add CDN `<script>` for Chart.js (`https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js`) before the closing `</body>`
  - Add `<script src="js/app.js" defer>` after the Chart.js CDN script
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.4, 3.1, 4.4, 4.5, 5.1, 5.5, 7.1, 8.1, 9.1, 10.3, 11.1, 11.2_

- [~] 2. Create `css/styles.css` with full theme and layout styles
  - [x] 2.1 Create `css/styles.css` and define CSS custom properties for both themes
    - Create the `css/` directory and `css/styles.css` file
    - Define `body.light-mode` rule with custom properties: `--bg-primary: #ffffff`, `--bg-secondary: #f5f5f5`, `--text-primary: #1a1a1a`, `--text-secondary: #555555`, `--accent: #4a90e2`, `--border: #dddddd`, `--error: #d32f2f`, `--over-limit-bg: #fff3e0`, `--over-limit-border: #e65100`
    - Define `body.dark-mode` rule with custom properties: `--bg-primary: #1e1e1e`, `--bg-secondary: #2d2d2d`, `--text-primary: #f0f0f0`, `--text-secondary: #aaaaaa`, `--accent: #64b5f6`, `--border: #444444`, `--error: #ef9a9a`, `--over-limit-bg: #3e2723`, `--over-limit-border: #ff8f00`
    - Apply `background-color: var(--bg-primary)` and `color: var(--text-primary)` to `body`; set `font-family`, `margin: 0`, `padding`
    - _Requirements: 9.2, 11.1_

  - [-] 2.2 Add layout styles for header, main, and all sections
    - Style `header` with flexbox (`display: flex; justify-content: space-between; align-items: center`), `background-color: var(--bg-secondary)`, `padding`, and `border-bottom: 1px solid var(--border)`
    - Style `main` with `max-width`, `margin: 0 auto`, and `padding`
    - Style each `section` and `details` with `margin-bottom`, `padding`, `background-color: var(--bg-secondary)`, `border: 1px solid var(--border)`, and `border-radius`
    - Style `#balance-section` to be visually prominent: larger `font-size`, `font-weight: bold`, `text-align: center`
    - Style `#balance-display` with a large font size and accent color
    - _Requirements: 3.1, 11.1_

  - [-] 2.3 Add transaction list styles including scrollable container and over-limit highlight
    - Style `#transaction-list` with `list-style: none`, `padding: 0`, `margin: 0`
    - Style `#transaction-list-section` with `max-height: 400px` and `overflow-y: scroll` so the list scrolls without shifting page layout
    - Style each `#transaction-list li` with `display: flex`, `justify-content: space-between`, `align-items: center`, `padding`, `border-bottom: 1px solid var(--border)`
    - Add `.over-limit` rule: `background-color: var(--over-limit-bg)` and `border-left: 4px solid var(--over-limit-border)` to visually distinguish over-limit rows
    - Style `#empty-state-msg` with `text-align: center`, `color: var(--text-secondary)`, `padding`
    - _Requirements: 2.1, 2.2, 8.3, 11.1_

  - [-] 2.4 Add form, input, button, and error message styles
    - Style `form`, `input`, `select`, and `button` elements using `var(--bg-primary)`, `var(--text-primary)`, `var(--border)`, `var(--accent)` for consistent theming
    - Style `.error-msg` with `color: var(--error)`, `font-size: 0.85em`, `display: block`, and `min-height: 1.2em` so layout does not shift when errors appear/disappear
    - Style `button` with `cursor: pointer`, `background-color: var(--accent)`, `color: #fff`, `border: none`, `border-radius`, `padding`
    - Style `.sort-btn` and `#theme-toggle` consistently with other buttons
    - _Requirements: 1.1, 1.4, 1.5, 5.3, 8.5, 11.1_

  - [~] 2.5 Add chart section, summary section, and warning banner styles
    - Style `#chart-section` with `text-align: center` and constrain `#spending-chart` canvas with `max-width: 400px; max-height: 400px; margin: 0 auto`
    - Style `#chart-empty-msg` with `color: var(--text-secondary)`, `padding`
    - Style `#summary-section` and `#summary-content` with appropriate spacing; style each month group heading and transaction row within the summary
    - Style `#warning-banner` as `position: fixed; bottom: 1rem; left: 50%; transform: translateX(-50%); background-color: var(--bg-secondary); border: 1px solid var(--border); padding: 0.75rem 1.5rem; border-radius; z-index: 1000; color: var(--text-primary)` so it is non-intrusive and does not block UI
    - _Requirements: 4.4, 6.1, 10.3, 10.4, 11.1_

- [x] 3. Create `js/app.js` — Storage and State modules
  - Create the `js/` directory and `js/app.js` file
  - Define the `PREDEFINED_CATEGORIES` constant array: `['Food', 'Transport', 'Fun', 'Gym', 'Utility Costs', 'Tax']`
  - Define the `STORAGE_KEYS` constant object mapping logical names to `ebv_`-prefixed localStorage key strings
  - Define the `state` object with all five fields: `transactions: []`, `customCategories: []`, `sortPreference: 'default'`, `spendingLimit: null`, `theme: 'light'`, `chartInstance: null`
  - Implement `storageAvailable()`: test read/write with a probe key; return `false` if any exception is thrown
  - Implement `storageGet(key)`: wrap `localStorage.getItem` + `JSON.parse` in try/catch; return `null` on any failure
  - Implement `storageSet(key, value)`: wrap `localStorage.setItem(key, JSON.stringify(value))` in try/catch; on failure call `showWarningBanner('Your change could not be saved. Storage may be full.')` and return `false`; return `true` on success
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 11.1_

- [-] 4. Implement Validation module in `js/app.js`
  - Implement `validateName(value)`: return `null` if trimmed value is non-empty; return error string `'Item name is required.'` otherwise
  - Implement `validateAmount(value)`: return `null` if value is a positive finite number, has at most 2 decimal places, and does not exceed `999999999.99`; return descriptive error string for zero, negative, non-numeric, too many decimals, or over-max cases
  - Implement `validateCategory(value, allCategories)`: return `null` if value is in `allCategories`; return error string otherwise
  - Implement `validateCustomCategory(name, existingCategories)`: trim the name; return error if empty/whitespace-only; return error if length exceeds 50; return error if case-insensitive match found in `existingCategories`; return `null` if valid
  - Implement `validateSpendingLimit(value)`: apply the same rules as `validateAmount`; return `null` if valid, error string otherwise
  - _Requirements: 1.4, 1.5, 5.3, 5.4, 8.5_

- [~] 5. Implement Render module in `js/app.js`
  - Implement `showError(fieldId, msg)`: set `textContent` of `#${fieldId}-error` span and remove `hidden` attribute (or set `display` to visible)
  - Implement `clearError(fieldId)`: clear `textContent` of `#${fieldId}-error` span and add `hidden` attribute
  - Implement `clearAllErrors()`: call `clearError` for `item-name`, `item-amount`, `item-category`, `limit`, `custom-cat`
  - Implement `showWarningBanner(msg)`: set `#warning-banner` `textContent`, remove `hidden`, cancel any pending hide timer, schedule `setAttribute('hidden','')` after 4000 ms via `setTimeout`
  - Implement `renderBalance()`: compute sum of `state.transactions` amounts using `Math.round((sum + Number.EPSILON) * 100) / 100`; format as `"$X,XXX.XX"` using `toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})`; set `#balance-display` `textContent`
  - Implement `buildTransactionRow(tx)`: create `<li data-id="${tx.id}">` containing spans for name, formatted amount (currency, 2 dp), category, and a `<button class="delete-btn" data-id="${tx.id}">Delete</button>`; apply `over-limit` class if `state.spendingLimit !== null && tx.amount > state.spendingLimit`
  - Implement `renderTransactionList()`: call `getSortedTransactions()`; clear `#transaction-list`; if empty show `#empty-state-msg` and hide list; else hide `#empty-state-msg`, append a `buildTransactionRow(tx)` `<li>` for each transaction
  - Implement `renderCategoryDropdown()`: clear `<select id="item-category">`; append one `<option>` per category from `getAllCategories()`; add a blank/placeholder first option
  - Implement `renderSummary()`: group `state.transactions` by calendar month-year from `timestamp`; sort groups descending by date; for each group build a heading with month-year label and formatted total, and list each transaction sorted by timestamp descending; set `#summary-content` innerHTML
  - Implement `renderLimitDisplay()`: set `#limit-display` text to current limit formatted as currency, or `'None'` if `state.spendingLimit` is `null`
  - _Requirements: 1.4, 1.5, 2.1, 2.4, 3.1, 3.4, 3.5, 5.3, 6.1, 6.2, 8.3, 10.3, 10.4_

- [~] 6. Implement Transactions module in `js/app.js`
  - Implement `getSortedTransactions()`: return a sorted copy of `state.transactions` (never mutate the original); apply sort based on `state.sortPreference`: `amount-asc` (ascending amount), `amount-desc` (descending amount), `category-az` (lexicographic category), `default` (timestamp descending); use timestamp descending as tiebreaker for all non-default sorts
  - Implement `addTransaction(name, amount, category)`: build transaction object with `id` (`crypto.randomUUID()` or `Date.now().toString()` fallback), `name` (trimmed), `amount` (parsed float rounded to 2 dp via `Math.round`), `category`, `timestamp` (`new Date().toISOString()`); push to `state.transactions`; call `storageSet('ebv_transactions', state.transactions)`; call `renderTransactionList()`, `renderBalance()`, `updateChart()`, `renderSummary()`
  - Implement `deleteTransaction(id)`: filter `state.transactions` to remove the matching id; call `storageSet`; call `renderTransactionList()`, `renderBalance()`, `updateChart()`, `renderSummary()`
  - _Requirements: 1.3, 1.6, 2.3, 3.2, 3.3, 4.2, 4.3, 6.4, 7.2, 7.3, 10.1_

- [~] 7. Implement Categories and SpendingLimit modules in `js/app.js`
  - Implement `getAllCategories()`: return `[...PREDEFINED_CATEGORIES, ...state.customCategories]`
  - Implement `addCustomCategory(name)`: validate with `validateCustomCategory`; if invalid call `showError('custom-cat', errorMsg)` and return; trim name; push to `state.customCategories`; call `storageSet('ebv_custom_categories', state.customCategories)`; call `renderCategoryDropdown()`; if `state.customCategories.length >= 50` set `#custom-cat-input` `disabled` and show `#custom-cat-max-msg`
  - Implement `applySpendingLimitHighlights()`: query all `#transaction-list li[data-id]`; for each, look up the transaction amount by `data-id`; add class `over-limit` if `state.spendingLimit !== null && amount > state.spendingLimit`; remove class otherwise
  - Implement `saveSpendingLimit(value)`: validate with `validateSpendingLimit`; if invalid call `showError('limit', errorMsg)` and return; set `state.spendingLimit = Math.round(parseFloat(value) * 100) / 100`; call `storageSet('ebv_spending_limit', state.spendingLimit)`; call `applySpendingLimitHighlights()` and `renderLimitDisplay()`
  - Implement `clearSpendingLimit()`: set `state.spendingLimit = null`; call `storageSet('ebv_spending_limit', null)`; query all `#transaction-list li` and remove `over-limit` class from each; call `renderLimitDisplay()`; clear `#limit-input` value
  - _Requirements: 1.2, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 8.2, 8.3, 8.4, 8.6, 10.1_

- [~] 8. Implement Chart module in `js/app.js`
  - Define a `CHART_COLORS` constant array of at least 12 distinct hex color strings for pie slices
  - Implement `buildChartData()`: aggregate `state.transactions` by category (sum amounts per category); exclude categories with total ≤ 0; compute grand total; build `labels` array as `"${category} ${Math.round((catTotal/grandTotal)*100)}%"`; build `data` array of totals; build `backgroundColors` array cycling through `CHART_COLORS`; return `{ labels, data, backgroundColors }`
  - Implement `initChart()`: get `#spending-chart` canvas context; create `new Chart(ctx, { type: 'pie', data: { labels: [], datasets: [{ data: [], backgroundColor: [] }] }, options: { plugins: { legend: { display: true } } } })`; store instance in `state.chartInstance`
  - Implement `updateChart()`: call `buildChartData()`; if no data (empty labels array): hide `#spending-chart` canvas (`hidden` attribute or `display:none`), show `#chart-empty-msg`; else: show canvas, hide `#chart-empty-msg`, update `state.chartInstance.data.labels`, `state.chartInstance.data.datasets[0].data`, `state.chartInstance.data.datasets[0].backgroundColor`, then call `state.chartInstance.update()`
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [~] 9. Implement Init module and FOUC prevention in `js/app.js`
  - Implement `applyThemeImmediately()`: synchronously read `localStorage.getItem('ebv_theme')` inside a try/catch; parse JSON; set `document.body.className` to `'dark-mode'` if value is `'dark'`, else `'light-mode'`; call this as the very first statement inside `init()` before any render calls
  - Implement `loadState()`: check `storageAvailable()`; if unavailable initialize all state fields to defaults and call `showWarningBanner('Local Storage is unavailable. Your data will not be saved between sessions.')` and return; otherwise call `storageGet` for each of the five keys and validate/sanitize each:
    - `ebv_transactions`: must be Array; filter elements that lack `id:string`, `name:string`, `amount:number>0`, `category:string`, `timestamp:string`; default `[]`
    - `ebv_custom_categories`: must be Array of strings; filter non-strings; cap at 50; default `[]`
    - `ebv_sort_preference`: must be one of `['default','amount-asc','amount-desc','category-az']`; default `'default'`
    - `ebv_spending_limit`: must be `null` or finite positive number; default `null`
    - `ebv_theme`: must be `'light'` or `'dark'`; default `'light'`
  - Implement `wireEventListeners()`:
    - `#transaction-form` `submit`: prevent default; validate all three fields; show/clear errors; if valid call `addTransaction()` and `form.reset()`
    - `#transaction-list` `click` (event delegation): if `event.target.matches('.delete-btn')` call `deleteTransaction(event.target.dataset.id)`
    - `.sort-btn` `click` (each button): set `state.sortPreference = button.dataset.sort`; call `storageSet('ebv_sort_preference', state.sortPreference)` (show warning on failure per Req 7.5); call `renderTransactionList()`
    - `#limit-save` `click`: call `saveSpendingLimit(#limit-input.value)`
    - `#limit-clear` `click`: call `clearSpendingLimit()`
    - `#custom-cat-save` `click`: call `addCustomCategory(#custom-cat-input.value)`; on success clear `#custom-cat-input` value and call `clearError('custom-cat')`
    - `#theme-toggle` `click`: toggle `state.theme` between `'light'` and `'dark'`; set `document.body.className` to `'dark-mode'` or `'light-mode'`; update `#theme-toggle` button text; call `storageSet('ebv_theme', state.theme)`
  - Implement `init()`: call `applyThemeImmediately()`; call `loadState()`; call `renderCategoryDropdown()`; call `renderTransactionList()`; call `renderBalance()`; call `initChart()` then `updateChart()`; call `renderSummary()`; call `renderLimitDisplay()`; call `wireEventListeners()`; restore `#limit-input` value from `state.spendingLimit` if set; restore custom category max-reached UI if `state.customCategories.length >= 50`; update `#theme-toggle` button text to reflect current theme
  - Add `document.addEventListener('DOMContentLoaded', init)` at the bottom of `app.js`
  - _Requirements: 1.3, 2.5, 5.6, 7.4, 7.5, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.5_

- [~] 10. Final checkpoint — verify all wiring and integration
  - Open `index.html` directly in a browser (no server needed) and confirm:
    - Theme class is applied before any visible content renders (no FOUC)
    - All form fields, buttons, and sections are present and styled correctly in both light and dark modes
    - Adding a transaction updates the list, balance, chart, and summary without page reload
    - Deleting a transaction updates all four regions within 100 ms
    - Sort buttons reorder the list correctly with tiebreaker applied
    - Spending limit highlights over-limit rows and clears correctly
    - Custom categories appear in the dropdown and persist across reload
    - Warning banner appears and auto-hides for storage failures
    - All data persists across page reload (close and reopen `index.html`)
  - Fix any integration issues found in `index.html`, `css/styles.css`, or `js/app.js`
  - _Requirements: 1.3, 2.3, 3.2, 4.2, 5.2, 6.4, 7.2, 8.4, 9.2, 10.1, 10.2, 11.3, 11.5_

## Notes

- The three deliverable files are: `index.html`, `css/styles.css`, `js/app.js` — no other files are created
- No build tools, npm, package.json, or node_modules are used at any point
- Chart.js is loaded exclusively via CDN (`https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js`)
- FOUC prevention is achieved by calling `applyThemeImmediately()` as the first statement in `init()`, which runs synchronously inside `DOMContentLoaded` before any paint
- All DOM updates must complete within 100 ms of the triggering user interaction (Requirements 11.5)
- `getSortedTransactions()` always returns a copy — `state.transactions` preserves insertion order so sort switching is non-destructive
- `storageSet` failures show a warning banner but never revert in-memory state or UI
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
