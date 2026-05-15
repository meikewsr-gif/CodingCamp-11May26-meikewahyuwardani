# Design Document: Expense and Budget Visualizer

## Overview

The Expense and Budget Visualizer is a single-page, client-side web application delivered as three files: `index.html`, `css/styles.css`, and `js/app.js`. There is no build step, no server, and no framework. Chart.js is loaded from a CDN. All state lives in memory during a session and is persisted to `localStorage` on every mutation.

The application presents a single scrollable page divided into logical sections:

1. **Header** — app title and dark/light mode toggle
2. **Balance Banner** — prominent total spending display
3. **Input Form** — add a transaction (name, amount, category)
4. **Spending Limit** — set/clear a per-transaction highlight threshold
5. **Custom Category** — add user-defined categories
6. **Sort Controls** — reorder the transaction list
7. **Transaction List** — scrollable list of all transactions with delete buttons
8. **Pie Chart** — Chart.js spending distribution by category
9. **Monthly Summary** — transactions grouped by month/year

All sections are always visible on the page (no routing, no tabs). The Summary View is a collapsible `<details>` element so it does not dominate the layout.

---

## Architecture

The entire application is a single JavaScript module (`app.js`) that follows a **state → render** cycle:

```
User Event
    │
    ▼
Mutate State (in-memory object)
    │
    ▼
Persist State (localStorage)
    │
    ▼
Re-render Affected UI Regions
```

There is no virtual DOM and no reactive framework. Each mutation function calls the specific render functions that need to update — not a full page re-render. This keeps DOM operations minimal and ensures all visible updates happen within the 100 ms budget required by the requirements.

### Module Boundaries (logical, all in app.js)

| Logical Module | Responsibility |
|---|---|
| `Storage` | Read/write localStorage; handle quota errors and parse failures |
| `State` | In-memory application state object; single source of truth |
| `Validation` | Pure functions that validate form inputs and return error messages |
| `Transactions` | Add, delete, sort transaction operations |
| `Categories` | Add custom category operations |
| `SpendingLimit` | Save, clear, apply highlight operations |
| `Chart` | Initialize and update the Chart.js pie chart |
| `Render` | DOM update functions for each UI region |
| `Init` | Bootstrap: load state from storage, wire event listeners, initial render |

---

## Components and Interfaces

### HTML Structure (index.html)

```
<body class="light-mode">                    ← theme class lives here
  <header>
    <h1>Expense & Budget Visualizer</h1>
    <button id="theme-toggle">Dark Mode</button>
  </header>

  <main>
    <section id="balance-section">
      <span id="balance-display">$0.00</span>
    </section>

    <section id="form-section">
      <form id="transaction-form">
        <input id="item-name" type="text" />
        <span id="item-name-error" class="error-msg"></span>
        <input id="item-amount" type="number" step="0.01" min="0.01" />
        <span id="item-amount-error" class="error-msg"></span>
        <select id="item-category"></select>
        <span id="item-category-error" class="error-msg"></span>
        <button type="submit">Add Transaction</button>
      </form>
    </section>

    <section id="spending-limit-section">
      <input id="limit-input" type="number" step="0.01" min="0.01" />
      <span id="limit-error" class="error-msg"></span>
      <button id="limit-save">Set Limit</button>
      <button id="limit-clear">Clear Limit</button>
      <span id="limit-display"></span>
    </section>

    <section id="custom-category-section">
      <input id="custom-cat-input" type="text" maxlength="50" />
      <span id="custom-cat-error" class="error-msg"></span>
      <button id="custom-cat-save">Add Category</button>
      <span id="custom-cat-max-msg" hidden>Maximum categories reached.</span>
    </section>

    <section id="sort-section">
      <label>Sort by:</label>
      <button class="sort-btn" data-sort="amount-asc">Amount ↑</button>
      <button class="sort-btn" data-sort="amount-desc">Amount ↓</button>
      <button class="sort-btn" data-sort="category-az">Category A–Z</button>
    </section>

    <section id="transaction-list-section">
      <ul id="transaction-list"></ul>
      <p id="empty-state-msg" hidden>No transactions yet. Add one above.</p>
    </section>

    <section id="chart-section">
      <canvas id="spending-chart"></canvas>
      <p id="chart-empty-msg" hidden>No data to display.</p>
    </section>

    <details id="summary-section">
      <summary>Monthly Summary</summary>
      <div id="summary-content"></div>
    </details>
  </main>

  <div id="warning-banner" hidden role="alert"></div>
</body>
```

### UI Component Descriptions

**Balance Banner** — A `<span>` updated by `renderBalance()`. Always reflects `state.transactions` sum.

**Transaction Form** — Standard HTML form. Inline `<span>` error elements are shown/hidden by `showError(id, msg)` / `clearError(id)`. On successful submit the form is reset via `form.reset()`.

**Transaction List** — A `<ul>` with `max-height` and `overflow-y: scroll`. Each `<li>` is built by `buildTransactionRow(tx)` and carries `data-id` attribute for O(1) delete targeting.

**Pie Chart** — A `<canvas>` element managed by a single Chart.js instance stored in `state.chartInstance`. Updated via `chart.data = …; chart.update()` — never destroyed and recreated.

**Monthly Summary** — A `<details>` element. `renderSummary()` rebuilds its inner HTML from `state.transactions` grouped and sorted by month.

**Warning Banner** — A fixed-position `<div>` shown briefly (auto-hides after 4 s) for non-blocking storage warnings.

---

## Data Models

### Transaction Object

```js
{
  id:        string,   // crypto.randomUUID() or Date.now().toString() fallback
  name:      string,   // trimmed, 1–200 chars
  amount:    number,   // positive float, rounded to 2 dp at entry time
  category:  string,   // one of PREDEFINED_CATEGORIES or custom categories
  timestamp: string    // ISO 8601 string from new Date().toISOString()
}
```

### Application State Object (in-memory)

```js
const state = {
  transactions:     [],        // Transaction[]
  customCategories: [],        // string[]  (max 50)
  sortPreference:   'default', // 'default' | 'amount-asc' | 'amount-desc' | 'category-az'
  spendingLimit:    null,      // number | null
  theme:            'light',   // 'light' | 'dark'
  chartInstance:    null       // Chart.js instance | null  (not persisted)
};
```

### Local Storage Schema

| Key | Value type | Default | Description |
|---|---|---|---|
| `ebv_transactions` | JSON array of Transaction | `[]` | All transaction records |
| `ebv_custom_categories` | JSON array of strings | `[]` | User-defined category names |
| `ebv_sort_preference` | JSON string | `"default"` | Active sort key |
| `ebv_spending_limit` | JSON number or `null` | `null` | Spending limit threshold |
| `ebv_theme` | JSON string `"light"` or `"dark"` | `"light"` | UI theme preference |

All keys are prefixed with `ebv_` to avoid collisions with other apps on the same origin.

### Predefined Categories (constant)

```js
const PREDEFINED_CATEGORIES = ['Food', 'Transport', 'Fun', 'Gym', 'Utility Costs', 'Tax'];
```

---

## Module / Function Design (app.js)

### Storage Module

```js
// Returns parsed value or null on any failure; never throws
function storageGet(key) { ... }

// Returns true on success, false on quota/unavailable failure
// Calls showWarningBanner() on failure
function storageSet(key, value) { ... }

// Returns true if localStorage is accessible at all
function storageAvailable() { ... }
```

### Validation Module

```js
// Returns null if valid, or an error string if invalid
function validateName(value)          { ... }  // non-empty after trim
function validateAmount(value)        { ... }  // positive number, ≤ 2 dp, ≤ 999999999.99
function validateCategory(value, all) { ... }  // must be in allCategories list
function validateCustomCategory(name, existing) { ... }  // 1–50 chars, no duplicate
function validateSpendingLimit(value) { ... }  // same rules as amount
```

### Transactions Module

```js
function addTransaction(name, amount, category) {
  // 1. Build transaction object with id, timestamp
  // 2. Push to state.transactions
  // 3. storageSet('ebv_transactions', state.transactions)
  // 4. renderTransactionList()
  // 5. renderBalance()
  // 6. updateChart()
  // 7. renderSummary()
}

function deleteTransaction(id) {
  // 1. Filter state.transactions
  // 2. storageSet(...)
  // 3. renderTransactionList()
  // 4. renderBalance()
  // 5. updateChart()
  // 6. renderSummary()
}

function getSortedTransactions() {
  // Returns a sorted copy of state.transactions based on state.sortPreference
  // Tiebreaker: timestamp descending
}
```

### Categories Module

```js
function getAllCategories() {
  return [...PREDEFINED_CATEGORIES, ...state.customCategories];
}

function addCustomCategory(name) {
  // 1. Validate (trimmed, unique, under limit)
  // 2. Push to state.customCategories
  // 3. storageSet('ebv_custom_categories', state.customCategories)
  // 4. renderCategoryDropdown()
  // 5. Check/update max-reached UI
}
```

### SpendingLimit Module

```js
function saveSpendingLimit(value) {
  // 1. Validate
  // 2. state.spendingLimit = parsed float rounded to 2 dp
  // 3. storageSet(...)
  // 4. applySpendingLimitHighlights()
  // 5. renderLimitDisplay()
}

function clearSpendingLimit() {
  // 1. state.spendingLimit = null
  // 2. storageSet('ebv_spending_limit', null)
  // 3. Remove highlight class from all rows
  // 4. renderLimitDisplay()
}

function applySpendingLimitHighlights() {
  // Iterates all <li data-id> elements
  // Adds/removes CSS class 'over-limit' based on state.spendingLimit
}
```

### Chart Module

```js
function initChart() {
  // Creates Chart.js pie chart on #spending-chart canvas
  // Stores instance in state.chartInstance
}

function updateChart() {
  // Aggregates state.transactions by category (sum per category, exclude 0)
  // If no data: hide canvas, show #chart-empty-msg
  // Else: show canvas, hide msg, update state.chartInstance.data and call .update()
}

function buildChartData() {
  // Returns { labels: string[], data: number[], backgroundColors: string[] }
  // Labels format: "Food 35%"
  // Colors: fixed palette cycling for up to N categories
}
```

### Render Module

```js
function renderBalance()          { ... }  // Updates #balance-display text
function renderTransactionList()  { ... }  // Rebuilds #transaction-list <ul>
function renderCategoryDropdown() { ... }  // Rebuilds <select> options
function renderSummary()          { ... }  // Rebuilds #summary-content
function renderLimitDisplay()     { ... }  // Shows current limit value or "None"
function buildTransactionRow(tx)  { ... }  // Returns <li> element for one transaction
function showError(fieldId, msg)  { ... }  // Sets text and shows error <span>
function clearError(fieldId)      { ... }  // Clears and hides error <span>
function clearAllErrors(formId)   { ... }  // Clears all errors in a form
function showWarningBanner(msg)   { ... }  // Shows #warning-banner, auto-hides after 4 s
```

### Init Module

```js
function loadState() {
  // Reads all 5 localStorage keys
  // Validates/sanitizes each; falls back to defaults on parse failure
  // Populates state object
}

function wireEventListeners() {
  // transaction-form submit
  // delete buttons (event delegation on #transaction-list)
  // sort buttons
  // limit-save, limit-clear
  // custom-cat-save
  // theme-toggle
}

function init() {
  // 1. Apply theme class immediately (before render) to prevent FOUC
  // 2. loadState()
  // 3. renderCategoryDropdown()
  // 4. renderTransactionList()
  // 5. renderBalance()
  // 6. initChart() then updateChart()
  // 7. renderSummary()
  // 8. renderLimitDisplay()
  // 9. wireEventListeners()
}

document.addEventListener('DOMContentLoaded', init);
```

---

## State Management Approach

State is a single plain JavaScript object (`const state = { ... }`) defined at module scope in `app.js`. It is the single source of truth. No data is read from the DOM to derive state — the DOM is always a projection of `state`.

**Mutation pattern:**
1. Validate input (pure function, no side effects)
2. Mutate `state` in-place
3. Call `storageSet(key, value)` — if it fails, show warning but keep in-memory state
4. Call the minimal set of render functions needed

**No event bus, no pub/sub.** Each mutation function explicitly calls its render dependencies. This is intentional: the app is small enough that explicit wiring is clearer than implicit reactivity.

**Sort state:** `state.sortPreference` is persisted. `getSortedTransactions()` is a pure function that returns a sorted copy — it never mutates `state.transactions`. The original insertion order is always preserved in `state.transactions` so that switching sort modes is non-destructive.

---

## Chart.js Integration Design

Chart.js is loaded via CDN in `index.html` before `app.js`:

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js"></script>
<script src="js/app.js" defer></script>
```

**Single instance pattern:** `initChart()` creates one `Chart` instance and stores it in `state.chartInstance`. All subsequent updates call `state.chartInstance.data.labels = …`, `state.chartInstance.data.datasets[0].data = …`, then `state.chartInstance.update()`. The instance is never destroyed and recreated — this avoids canvas memory leaks and flickering.

**Label format:** Each label is built as `"${category} ${pct}%"` where `pct = Math.round((categoryTotal / grandTotal) * 100)`. Labels are embedded directly in the chart slice (using Chart.js `datalabels` plugin or the built-in `tooltip` + `legend` combination). Since the requirement specifies labels on slices, the design uses Chart.js's built-in `plugins.legend` with `display: true` and custom `generateLabels` to include percentage, or alternatively the `chartjs-plugin-datalabels` CDN plugin.

**Color palette:** A fixed array of 12 distinct colors cycles for up to 12 categories (6 predefined + up to 6 custom before the palette repeats). Colors are defined as CSS hex values in a constant array in `app.js`.

**Empty state:** When `state.transactions` is empty or all category totals are zero, `updateChart()` hides the `<canvas>` and shows `#chart-empty-msg`. When data exists, it reverses this.

---

## Dark/Light Mode CSS Approach

Theme switching uses a single CSS class on `<body>`:

- `<body class="light-mode">` — default
- `<body class="dark-mode">` — dark theme

All color values are defined as CSS custom properties (variables) scoped to each theme class:

```css
/* Light mode (default) */
body.light-mode {
  --bg-primary:    #ffffff;
  --bg-secondary:  #f5f5f5;
  --text-primary:  #1a1a1a;
  --text-secondary:#555555;
  --accent:        #4a90e2;
  --border:        #dddddd;
  --error:         #d32f2f;
  --over-limit-bg: #fff3e0;
  --over-limit-border: #e65100;
}

/* Dark mode */
body.dark-mode {
  --bg-primary:    #1e1e1e;
  --bg-secondary:  #2d2d2d;
  --text-primary:  #f0f0f0;
  --text-secondary:#aaaaaa;
  --accent:        #64b5f6;
  --border:        #444444;
  --error:         #ef9a9a;
  --over-limit-bg: #3e2723;
  --over-limit-border: #ff8f00;
}

/* All components use variables */
body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
}
```

**FOUC prevention:** The theme class is applied in the very first line of `init()` — before any render calls — by reading `localStorage` directly (not through the `storageGet` wrapper, to avoid any async delay):

```js
function applyThemeImmediately() {
  try {
    const theme = JSON.parse(localStorage.getItem('ebv_theme')) || 'light';
    document.body.className = theme === 'dark' ? 'dark-mode' : 'light-mode';
  } catch {
    document.body.className = 'light-mode';
  }
}
```

This runs synchronously inside `DOMContentLoaded`, which fires before paint, preventing any flash.

**Toggle button label:** The button text updates to reflect the current mode ("Switch to Dark Mode" / "Switch to Light Mode").

---

## Error Handling Strategy for Local Storage Failures

### Failure Modes

| Failure | Cause | Strategy |
|---|---|---|
| `localStorage` unavailable | Private browsing, browser policy | `storageAvailable()` check at init; show persistent warning banner; run in memory-only mode |
| `JSON.parse` failure on read | Corrupted data, schema mismatch | Catch per-key; discard that key's value; use default; continue loading other keys |
| `localStorage.setItem` throws | Quota exceeded | Catch in `storageSet()`; show non-blocking warning banner; keep in-memory state intact |
| Unexpected data type on read | Schema version mismatch | Type-check after parse; discard and default if wrong type |

### Implementation Details

**`storageAvailable()`** — Tests read/write with a probe key before any real operations. Returns `false` if any exception is thrown.

**`storageGet(key)`** — Wraps `localStorage.getItem` + `JSON.parse` in a try/catch. Returns `null` on any failure. Callers treat `null` as "use default".

**`storageSet(key, value)`** — Wraps `localStorage.setItem(key, JSON.stringify(value))` in a try/catch. Returns `false` on failure and calls `showWarningBanner('Your change could not be saved. Storage may be full.')`.

**Per-field validation on load** — After `loadState()` parses each key, it validates the shape:
- `ebv_transactions`: must be an array; each element must have `id` (string), `name` (string), `amount` (positive number), `category` (string), `timestamp` (string). Invalid elements are filtered out.
- `ebv_custom_categories`: must be an array of strings; non-string elements are filtered out; array is capped at 50.
- `ebv_sort_preference`: must be one of the four valid sort keys; otherwise defaults to `'default'`.
- `ebv_spending_limit`: must be a positive number or `null`; otherwise defaults to `null`.
- `ebv_theme`: must be `'light'` or `'dark'`; otherwise defaults to `'light'`.

**Warning banner** — `#warning-banner` is a `role="alert"` `<div>` fixed at the bottom of the viewport. It auto-hides after 4 seconds via `setTimeout`. Multiple warnings queue by replacing the current message (no stacking). It is styled to be non-intrusive (small, semi-transparent) so it does not block the UI.

---

## Correctness Properties


*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid Transaction Addition Round-Trip

*For any* valid combination of item name (non-empty string), amount (positive number ≤ 2 dp), and category (from the full category list), calling `addTransaction()` should result in a transaction with those values being present in `state.transactions` and retrievable from `localStorage` under `ebv_transactions`.

**Validates: Requirements 1.3, 10.1**

---

### Property 2: Empty Field Rejection

*For any* combination of inputs where at least one required field (name, amount, or category) is empty or missing, the validation functions should return a non-null error string and `state.transactions` should remain unchanged.

**Validates: Requirements 1.4**

---

### Property 3: Invalid Amount Rejection

*For any* amount value that is zero, negative, non-numeric, has more than 2 decimal places, or exceeds 999,999,999.99, `validateAmount()` should return a non-null error string.

**Validates: Requirements 1.5**

---

### Property 4: Transaction Row Rendering Completeness

*For any* transaction object with valid fields, `buildTransactionRow()` should produce a DOM element whose text content includes the item name, the amount formatted to exactly 2 decimal places with a currency symbol, the category label, and a delete button element.

**Validates: Requirements 2.1**

---

### Property 5: Delete Removes Correct Transaction

*For any* non-empty array of transactions in `state.transactions`, calling `deleteTransaction(id)` with a valid id should result in exactly that transaction being absent from `state.transactions` and from `localStorage`, while all other transactions remain present and unchanged.

**Validates: Requirements 2.3**

---

### Property 6: Full State Restore Round-Trip

*For any* valid complete application state (transactions array, custom categories array, sort preference, spending limit, theme) written to `localStorage`, calling `loadState()` should populate all five `state` fields with values equal to what was written, with no field substituted for a default.

**Validates: Requirements 2.5, 10.2**

---

### Property 7: Balance Invariant

*For any* array of transaction amounts (including the empty array and arrays containing values that produce floating-point artifacts), the value displayed by `renderBalance()` should equal the sum of all amounts rounded to exactly 2 decimal places, formatted with a currency symbol and comma thousands separators (e.g., `"$1,234.56"`). The empty array should display `"$0.00"`.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

---

### Property 8: Chart Data Excludes Zero-Total Categories

*For any* array of transactions, `buildChartData()` should return labels and data values only for categories whose summed transaction amounts are strictly greater than zero; no category with a zero or negative total should appear in the output.

**Validates: Requirements 4.1**

---

### Property 9: Chart Label Format

*For any* non-empty array of transactions, every label produced by `buildChartData()` should match the pattern `"<CategoryName> <N>%"` where `N` is the integer percentage of that category's total relative to the grand total, and the percentages across all labels sum to approximately 100 (allowing for rounding).

**Validates: Requirements 4.6**

---

### Property 10: Valid Custom Category Addition

*For any* string of 1–50 non-whitespace characters (after trimming leading/trailing whitespace) that does not case-insensitively match any existing category, calling `addCustomCategory()` should append the trimmed name to `state.customCategories` and persist the updated array to `localStorage` under `ebv_custom_categories`.

**Validates: Requirements 5.2**

---

### Property 11: Whitespace Custom Category Rejection

*For any* string composed entirely of whitespace characters (including the empty string), `validateCustomCategory()` should return a non-null error string and `state.customCategories` should remain unchanged.

**Validates: Requirements 5.3**

---

### Property 12: Duplicate Custom Category Rejection

*For any* existing category name (predefined or custom), attempting to add a string that matches it case-insensitively (after trimming) should cause `validateCustomCategory()` to return a non-null error string indicating a duplicate, and `state.customCategories` should remain unchanged.

**Validates: Requirements 5.4**

---

### Property 13: Custom Categories Restore Round-Trip

*For any* array of valid custom category strings (up to 50 elements) written to `localStorage` under `ebv_custom_categories`, calling `loadState()` should populate `state.customCategories` with exactly those strings in the same order.

**Validates: Requirements 5.6**

---

### Property 14: Monthly Summary Grouping and Ordering

*For any* array of transactions with varying timestamps, the summary grouping function should: (a) group all transactions by calendar month and year, (b) order the groups in descending chronological order (most recent month first), (c) within each group order transactions by timestamp descending, and (d) compute each group's total as the sum of its transactions' amounts rounded to 2 decimal places.

**Validates: Requirements 6.1, 6.2**

---

### Property 15: Sort Correctness with Tiebreaker

*For any* array of transactions and any valid sort preference (`'amount-asc'`, `'amount-desc'`, `'category-az'`, or `'default'`), `getSortedTransactions()` should return a new array (not mutating the original) where: (a) for `amount-asc` all amounts are non-decreasing, (b) for `amount-desc` all amounts are non-increasing, (c) for `category-az` all category strings are lexicographically non-decreasing, (d) for `default` the order is by timestamp descending, and (e) in all cases, ties are broken by timestamp descending.

**Validates: Requirements 7.2**

---

### Property 16: Sort Preference Restore

*For any* valid sort preference string (`'default'`, `'amount-asc'`, `'amount-desc'`, or `'category-az'`) written to `localStorage` under `ebv_sort_preference`, calling `loadState()` should set `state.sortPreference` to that exact value. An absent or unrecognized value should result in `state.sortPreference` being set to `'default'`.

**Validates: Requirements 7.4**

---

### Property 17: Spending Limit Highlight Application

*For any* valid spending limit value and any array of transactions, after calling `saveSpendingLimit()` followed by `applySpendingLimitHighlights()`, every rendered transaction row whose `amount` is strictly greater than the limit should have the `over-limit` CSS class applied, and every row whose `amount` is less than or equal to the limit should not have that class.

**Validates: Requirements 8.2, 8.3**

---

### Property 18: Invalid Spending Limit Rejection

*For any* value that is zero, negative, non-numeric, has more than 2 decimal places, or exceeds 999,999,999.99, `validateSpendingLimit()` should return a non-null error string and `state.spendingLimit` should remain unchanged.

**Validates: Requirements 8.5**

---

### Property 19: Theme Toggle Switches Class

*For any* current theme state (`'light'` or `'dark'`), activating the theme toggle should result in `document.body` having the opposite theme class (`'dark-mode'` ↔ `'light-mode'`), and `localStorage` under `ebv_theme` should be updated to the new theme value.

**Validates: Requirements 9.2, 9.3**

---

### Property 20: Theme Restore from Storage

*For any* stored theme value (`'light'` or `'dark'`) in `localStorage` under `ebv_theme`, calling `applyThemeImmediately()` should set `document.body.className` to `'dark-mode'` or `'light-mode'` respectively. An absent or unrecognized value should result in `'light-mode'` being applied.

**Validates: Requirements 9.4, 9.5**

---

### Property 21: Partial State Corruption Isolation

*For any* `localStorage` state where exactly one field contains an invalid value (wrong type, unrecognizable schema, or unparseable JSON), calling `loadState()` should: (a) substitute the default value for only that corrupted field, and (b) correctly load all other fields from storage without substituting their defaults.

**Validates: Requirements 10.5**

---

## Error Handling

### Local Storage Unavailability

When `storageAvailable()` returns `false` at startup, `loadState()` skips all `storageGet` calls and initializes every state field to its default value. A persistent warning banner is shown: *"Local Storage is unavailable. Your data will not be saved between sessions."* The app remains fully functional in-memory for the current session.

### JSON Parse Failures

`storageGet(key)` catches all exceptions from `JSON.parse`. On failure it returns `null`. Each caller in `loadState()` treats `null` as "use default for this field." Other fields are unaffected.

### Type/Schema Validation on Load

After parsing, each field is validated:

```
ebv_transactions      → must be Array; each element must have id:string, name:string,
                        amount:number>0, category:string, timestamp:string
                        → invalid elements are filtered out; non-array → default []

ebv_custom_categories → must be Array of strings; non-strings filtered; capped at 50
                        → non-array → default []

ebv_sort_preference   → must be one of ['default','amount-asc','amount-desc','category-az']
                        → otherwise → 'default'

ebv_spending_limit    → must be null or a finite positive number
                        → otherwise → null

ebv_theme             → must be 'light' or 'dark'
                        → otherwise → 'light'
```

### Write Failures (Quota Exceeded)

`storageSet(key, value)` catches `QuotaExceededError` and any other exception from `setItem`. On failure it returns `false` and calls `showWarningBanner('Your change could not be saved. Storage may be full.')`. The in-memory `state` is never rolled back — the UI reflects the user's action even if it could not be persisted.

### Warning Banner

`showWarningBanner(msg)` sets `#warning-banner` text content, removes the `hidden` attribute, and schedules `setAttribute('hidden', '')` after 4000 ms via `setTimeout`. If called again before the timer fires, the previous timer is cancelled (`clearTimeout`) and a new one is set, so the banner stays visible for 4 s from the most recent warning.

---

## Testing Strategy

### Dual Testing Approach

The testing strategy combines **unit/example-based tests** for specific behaviors and **property-based tests** for universal correctness guarantees.

**Unit tests** cover:
- Specific examples demonstrating correct behavior (form renders with correct fields, empty state message appears, etc.)
- Integration points (Chart.js instance is created, event listeners fire correctly)
- Edge cases and error conditions (empty storage, quota exceeded, corrupted data)

**Property-based tests** cover:
- Universal properties that hold for all valid inputs (balance invariant, sort correctness, validation rejection, etc.)
- Each property maps directly to a numbered Correctness Property in this document

### Property-Based Testing Library

Since the app uses Vanilla JavaScript with no build tools, property-based tests will use **[fast-check](https://github.com/dubzzz/fast-check)** loaded via CDN in a test HTML file (not part of the production build). fast-check is a mature, well-maintained PBT library for JavaScript that requires no build step.

Each property test is configured to run a minimum of **100 iterations**.

### Property Test Tag Format

Each property test is tagged with a comment:

```js
// Feature: expense-budget-visualizer, Property N: <property_text>
```

### Property Test Mapping

| Property | Test Description | fast-check Arbitraries |
|---|---|---|
| P1: Transaction addition round-trip | Generate valid (name, amount, category) → add → verify in state and storage | `fc.string()`, `fc.float()`, `fc.constantFrom(...categories)` |
| P2: Empty field rejection | Generate combinations with ≥1 empty field → validate → expect error | `fc.option(fc.string())` combinations |
| P3: Invalid amount rejection | Generate zero/negative/non-numeric amounts → validateAmount → expect error | `fc.oneof(fc.constant(0), fc.float({max: 0}), fc.string())` |
| P4: Row rendering completeness | Generate transaction → buildTransactionRow → check all fields present | `fc.record({id, name, amount, category, timestamp})` |
| P5: Delete removes correct transaction | Generate transactions array + pick one id → delete → verify absent | `fc.array(transactionArb)` + `fc.nat()` for index |
| P6: Full state restore round-trip | Generate full state → write to storage → loadState → compare | `fc.record(...)` for all state fields |
| P7: Balance invariant | Generate amounts array → sum → compare to renderBalance output | `fc.array(fc.float({min: 0.01, max: 999999999.99}))` |
| P8: Chart excludes zero categories | Generate transactions → buildChartData → verify no zero-total labels | `fc.array(transactionArb)` |
| P9: Chart label format | Generate transactions → buildChartData → verify label pattern | `fc.array(transactionArb, {minLength: 1})` |
| P10: Valid custom category addition | Generate valid category name → addCustomCategory → verify in state/storage | `fc.string({minLength: 1, maxLength: 50})` |
| P11: Whitespace category rejection | Generate whitespace strings → validateCustomCategory → expect error | `fc.stringOf(fc.constantFrom(' ', '\t', '\n'))` |
| P12: Duplicate category rejection | Generate existing category → try add same (any case) → expect error | `fc.constantFrom(...allCategories)` + case transform |
| P13: Custom categories restore | Generate string array → write to storage → loadState → compare | `fc.array(fc.string(), {maxLength: 50})` |
| P14: Summary grouping and ordering | Generate transactions with varied timestamps → group → verify order/sums | `fc.array(transactionArb)` with date arbitraries |
| P15: Sort correctness | Generate transactions + sort key → getSortedTransactions → verify order | `fc.array(transactionArb)` + `fc.constantFrom(...sortKeys)` |
| P16: Sort preference restore | Generate valid sort key → write to storage → loadState → compare | `fc.constantFrom('default','amount-asc','amount-desc','category-az')` |
| P17: Spending limit highlights | Generate limit + transactions → apply → verify CSS classes | `fc.float({min: 0.01})` + `fc.array(transactionArb)` |
| P18: Invalid limit rejection | Generate invalid limit values → validateSpendingLimit → expect error | `fc.oneof(fc.constant(0), fc.float({max: 0}), fc.string())` |
| P19: Theme toggle switches class | Generate current theme → toggle → verify opposite class + storage | `fc.constantFrom('light', 'dark')` |
| P20: Theme restore from storage | Generate theme value → write to storage → applyThemeImmediately → verify class | `fc.constantFrom('light', 'dark')` |
| P21: Partial corruption isolation | Generate valid state + corrupt one field → loadState → verify others intact | `fc.record(...)` + `fc.nat({max: 4})` for field index |

### Unit Test Coverage

Unit tests (example-based) cover:
- DOM structure: form fields exist, sort buttons exist, theme toggle exists
- Empty state: no transactions → empty-state message visible, balance shows "$0.00", chart shows placeholder
- Form reset after successful add
- Warning banner auto-hides after 4 s
- `storageAvailable()` returns false when localStorage is blocked (mocked)
- Write failure shows warning banner without reverting UI
- Clearing spending limit removes all `over-limit` classes
- Custom category max (50) disables input and shows message
