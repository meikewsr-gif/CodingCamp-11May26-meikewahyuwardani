// =============================================================================
// CONSTANTS
// =============================================================================

const PREDEFINED_CATEGORIES = ['Food', 'Transport', 'Fun', 'Gym', 'Utility Costs', 'Tax'];

const STORAGE_KEYS = {
  transactions:     'ebv_transactions',
  customCategories: 'ebv_custom_categories',
  sortPreference:   'ebv_sort_preference',
  spendingLimit:    'ebv_spending_limit',
  theme:            'ebv_theme'
};

// =============================================================================
// STATE
// =============================================================================

const state = {
  transactions:     [],
  customCategories: [],
  sortPreference:   'default',
  spendingLimit:    null,
  theme:            'light',
  chartInstance:    null
};

// =============================================================================
// STORAGE MODULE
// =============================================================================

/**
 * Returns true if localStorage is accessible for read/write operations.
 * Tests with a probe key to detect private-browsing or policy restrictions.
 */
function storageAvailable() {
  const probeKey = '__ebv_probe__';
  try {
    localStorage.setItem(probeKey, '1');
    localStorage.removeItem(probeKey);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Reads and JSON-parses a value from localStorage.
 * Returns null on any failure (missing key, parse error, unavailable storage).
 * @param {string} key
 * @returns {*} parsed value or null
 */
function storageGet(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

/**
 * JSON-serializes a value and writes it to localStorage.
 * Returns true on success, false on failure.
 * Shows a warning banner if the write fails (e.g. quota exceeded).
 * @param {string} key
 * @param {*} value
 * @returns {boolean}
 */
function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    showWarningBanner('Your change could not be saved. Storage may be full.');
    return false;
  }
}

// =============================================================================
// VALIDATION MODULE
// =============================================================================

/**
 * Validates an item name.
 * Returns null if the trimmed value is non-empty; returns an error string otherwise.
 * @param {string} value
 * @returns {string|null}
 */
function validateName(value) {
  if (typeof value === 'string' && value.trim().length > 0) {
    return null;
  }
  return 'Item name is required.';
}

/**
 * Validates a transaction amount or spending limit.
 * Returns null if value is a positive finite number, has at most 2 decimal places,
 * and does not exceed 999999999.99.
 * Returns a descriptive error string for any invalid case.
 * @param {*} value
 * @returns {string|null}
 */
function validateAmount(value) {
  const MAX_AMOUNT = 999999999.99;

  // Check for non-numeric / empty
  if (value === '' || value === null || value === undefined) {
    return 'Amount is required.';
  }

  const num = Number(value);

  if (!isFinite(num) || isNaN(num)) {
    return 'Amount must be a valid number.';
  }

  if (num <= 0) {
    return 'Amount must be a positive number greater than 0.';
  }

  // Check decimal places: convert to string and inspect the fractional part
  const strValue = String(value).trim();
  const dotIndex = strValue.indexOf('.');
  if (dotIndex !== -1) {
    const decimals = strValue.length - dotIndex - 1;
    if (decimals > 2) {
      return 'Amount cannot have more than 2 decimal places.';
    }
  }

  if (num > MAX_AMOUNT) {
    return 'Amount cannot exceed 999,999,999.99.';
  }

  return null;
}

/**
 * Validates a category selection.
 * Returns null if value is in allCategories; returns an error string otherwise.
 * @param {string} value
 * @param {string[]} allCategories
 * @returns {string|null}
 */
function validateCategory(value, allCategories) {
  if (allCategories.includes(value)) {
    return null;
  }
  return 'Please select a valid category.';
}

/**
 * Validates a custom category name.
 * Trims the name, then:
 *   - Returns error if empty/whitespace-only
 *   - Returns error if length exceeds 50 characters
 *   - Returns error if a case-insensitive match is found in existingCategories
 *   - Returns null if valid
 * @param {string} name
 * @param {string[]} existingCategories
 * @returns {string|null}
 */
function validateCustomCategory(name, existingCategories) {
  const trimmed = (typeof name === 'string') ? name.trim() : '';

  if (trimmed.length === 0) {
    return 'Category name is required.';
  }

  if (trimmed.length > 50) {
    return 'Category name cannot exceed 50 characters.';
  }

  const lowerTrimmed = trimmed.toLowerCase();
  const isDuplicate = existingCategories.some(
    cat => cat.toLowerCase() === lowerTrimmed
  );
  if (isDuplicate) {
    return 'This category already exists.';
  }

  return null;
}

/**
 * Validates a spending limit value.
 * Applies the same rules as validateAmount.
 * Returns null if valid, or a descriptive error string otherwise.
 * @param {*} value
 * @returns {string|null}
 */
function validateSpendingLimit(value) {
  return validateAmount(value);
}

// =============================================================================
// RENDER MODULE
// =============================================================================

// Tracks the pending auto-hide timer for the warning banner
let _warningBannerTimer = null;

/**
 * Shows an inline validation error for a form field.
 * Sets the textContent of the #${fieldId}-error span and makes it visible.
 * @param {string} fieldId
 * @param {string} msg
 */
function showError(fieldId, msg) {
  const el = document.getElementById(`${fieldId}-error`);
  if (!el) return;
  el.textContent = msg;
  el.removeAttribute('hidden');
}

/**
 * Clears the inline validation error for a form field.
 * Empties the textContent of the #${fieldId}-error span and hides it.
 * @param {string} fieldId
 */
function clearError(fieldId) {
  const el = document.getElementById(`${fieldId}-error`);
  if (!el) return;
  el.textContent = '';
  el.setAttribute('hidden', '');
}

/**
 * Clears all inline validation errors for the transaction form and
 * the spending limit / custom category inputs.
 */
function clearAllErrors() {
  ['item-name', 'item-amount', 'item-category', 'limit', 'custom-cat'].forEach(clearError);
}

/**
 * Shows the warning banner with the given message and auto-hides it after 4 s.
 * If a hide timer is already pending it is cancelled and restarted.
 * @param {string} msg
 */
function showWarningBanner(msg) {
  const banner = document.getElementById('warning-banner');
  if (!banner) return;
  banner.textContent = msg;
  banner.removeAttribute('hidden');

  if (_warningBannerTimer !== null) {
    clearTimeout(_warningBannerTimer);
  }
  _warningBannerTimer = setTimeout(() => {
    banner.setAttribute('hidden', '');
    _warningBannerTimer = null;
  }, 4000);
}

/**
 * Recomputes the total of all transactions and updates #balance-display.
 * Uses banker's-style rounding to avoid floating-point drift.
 */
function renderBalance() {
  const sum = state.transactions.reduce((acc, tx) => acc + tx.amount, 0);
  const rounded = Math.round((sum + Number.EPSILON) * 100) / 100;
  const formatted = '$' + rounded.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const el = document.getElementById('balance-display');
  if (el) el.textContent = formatted;
}

/**
 * Builds a single <li> element for a transaction row.
 * Applies the 'over-limit' CSS class when the transaction amount exceeds
 * the current spending limit.
 * @param {Object} tx  Transaction object
 * @returns {HTMLLIElement}
 */
function buildTransactionRow(tx) {
  const li = document.createElement('li');
  li.dataset.id = tx.id;

  // Apply over-limit highlight
  if (state.spendingLimit !== null && tx.amount > state.spendingLimit) {
    li.classList.add('over-limit');
  }

  // Name span
  const nameSpan = document.createElement('span');
  nameSpan.className = 'tx-name';
  nameSpan.textContent = tx.name;

  // Amount span — formatted as currency with exactly 2 decimal places
  const amountSpan = document.createElement('span');
  amountSpan.className = 'tx-amount';
  amountSpan.textContent = '$' + tx.amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  // Category span
  const categorySpan = document.createElement('span');
  categorySpan.className = 'tx-category';
  categorySpan.textContent = tx.category;

  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.dataset.id = tx.id;
  deleteBtn.textContent = 'Delete';

  li.appendChild(nameSpan);
  li.appendChild(amountSpan);
  li.appendChild(categorySpan);
  li.appendChild(deleteBtn);

  return li;
}

/**
 * Rebuilds the #transaction-list <ul> from the current sorted transactions.
 * Shows #empty-state-msg when there are no transactions.
 */
function renderTransactionList() {
  const list = document.getElementById('transaction-list');
  const emptyMsg = document.getElementById('empty-state-msg');
  if (!list) return;

  // Clear existing rows
  list.innerHTML = '';

  const sorted = getSortedTransactions();

  if (sorted.length === 0) {
    if (emptyMsg) emptyMsg.removeAttribute('hidden');
    list.setAttribute('hidden', '');
  } else {
    if (emptyMsg) emptyMsg.setAttribute('hidden', '');
    list.removeAttribute('hidden');
    sorted.forEach(tx => list.appendChild(buildTransactionRow(tx)));
  }
}

/**
 * Rebuilds the #item-category <select> options from the full category list.
 * Prepends a blank placeholder option.
 */
function renderCategoryDropdown() {
  const select = document.getElementById('item-category');
  if (!select) return;

  select.innerHTML = '';

  // Blank placeholder
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = '-- Select a category --';
  select.appendChild(placeholder);

  getAllCategories().forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    select.appendChild(option);
  });
}

/**
 * Rebuilds the #summary-content div with transactions grouped by calendar
 * month-year, groups sorted descending (most recent first), and within each
 * group transactions sorted by timestamp descending.
 */
function renderSummary() {
  const container = document.getElementById('summary-content');
  if (!container) return;

  // Group transactions by "YYYY-MM" key derived from timestamp
  const groups = {};
  state.transactions.forEach(tx => {
    const date = new Date(tx.timestamp);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  });

  // Sort group keys descending (most recent month first)
  const sortedKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));

  if (sortedKeys.length === 0) {
    container.innerHTML = '<p>No transactions to summarise.</p>';
    return;
  }

  let html = '';

  sortedKeys.forEach(key => {
    const txs = groups[key];

    // Sort transactions within the group by timestamp descending
    const sortedTxs = txs.slice().sort((a, b) =>
      new Date(b.timestamp) - new Date(a.timestamp)
    );

    // Compute group total with rounding
    const total = Math.round(
      (sortedTxs.reduce((acc, tx) => acc + tx.amount, 0) + Number.EPSILON) * 100
    ) / 100;

    // Build a human-readable month-year label (e.g. "May 2025")
    const [year, month] = key.split('-');
    const label = new Date(Number(year), Number(month) - 1, 1)
      .toLocaleString('en-US', { month: 'long', year: 'numeric' });

    const formattedTotal = '$' + total.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    html += `<div class="summary-group">`;
    html += `<h3 class="summary-month">${label} — ${formattedTotal}</h3>`;
    html += `<ul class="summary-list">`;

    sortedTxs.forEach(tx => {
      const amt = '$' + tx.amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      html += `<li class="summary-item">`;
      html += `<span class="summary-name">${tx.name}</span>`;
      html += `<span class="summary-amount">${amt}</span>`;
      html += `<span class="summary-category">${tx.category}</span>`;
      html += `</li>`;
    });

    html += `</ul></div>`;
  });

  container.innerHTML = html;
}

/**
 * Updates #limit-display to show the current spending limit formatted as
 * currency, or the string 'None' when no limit is set.
 */
function renderLimitDisplay() {
  const el = document.getElementById('limit-display');
  if (!el) return;

  if (state.spendingLimit === null) {
    el.textContent = 'None';
  } else {
    el.textContent = '$' + state.spendingLimit.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}

// =============================================================================
// TRANSACTIONS MODULE
// =============================================================================

/**
 * Returns a sorted copy of state.transactions based on state.sortPreference.
 * Never mutates the original array.
 *
 * Sort modes:
 *   'amount-asc'  — ascending by amount
 *   'amount-desc' — descending by amount
 *   'category-az' — lexicographic ascending by category
 *   'default'     — timestamp descending (insertion/chronological order reversed)
 *
 * Tiebreaker for all non-default sorts: timestamp descending.
 *
 * @returns {Object[]} sorted copy of state.transactions
 */
function getSortedTransactions() {
  const copy = state.transactions.slice();

  // Tiebreaker: timestamp descending (more recent first)
  const byTimestampDesc = (a, b) =>
    new Date(b.timestamp) - new Date(a.timestamp);

  switch (state.sortPreference) {
    case 'amount-asc':
      copy.sort((a, b) => {
        if (a.amount !== b.amount) return a.amount - b.amount;
        return byTimestampDesc(a, b);
      });
      break;

    case 'amount-desc':
      copy.sort((a, b) => {
        if (a.amount !== b.amount) return b.amount - a.amount;
        return byTimestampDesc(a, b);
      });
      break;

    case 'category-az':
      copy.sort((a, b) => {
        const cmp = a.category.localeCompare(b.category);
        if (cmp !== 0) return cmp;
        return byTimestampDesc(a, b);
      });
      break;

    case 'default':
    default:
      copy.sort(byTimestampDesc);
      break;
  }

  return copy;
}

/**
 * Builds a new transaction object and adds it to state.transactions.
 * Persists the updated array to localStorage, then re-renders all affected
 * UI regions: transaction list, balance, chart, and monthly summary.
 *
 * @param {string} name      Raw item name (will be trimmed)
 * @param {string|number} amount  Raw amount value (will be parsed and rounded to 2 dp)
 * @param {string} category  Category string (must be a valid category)
 */
function addTransaction(name, amount, category) {
  // Generate a unique id — prefer crypto.randomUUID(), fall back to Date.now()
  const id = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
    ? crypto.randomUUID()
    : Date.now().toString();

  const transaction = {
    id,
    name:      String(name).trim(),
    amount:    Math.round(parseFloat(amount) * 100) / 100,
    category,
    timestamp: new Date().toISOString()
  };

  state.transactions.push(transaction);

  storageSet(STORAGE_KEYS.transactions, state.transactions);

  renderTransactionList();
  renderBalance();
  updateChart();
  renderSummary();
}

/**
 * Removes the transaction with the given id from state.transactions.
 * Persists the updated array to localStorage, then re-renders all affected
 * UI regions: transaction list, balance, chart, and monthly summary.
 *
 * @param {string} id  The id of the transaction to remove
 */
function deleteTransaction(id) {
  state.transactions = state.transactions.filter(tx => tx.id !== id);

  storageSet(STORAGE_KEYS.transactions, state.transactions);

  renderTransactionList();
  renderBalance();
  updateChart();
  renderSummary();
}

// =============================================================================
// CATEGORIES MODULE
// =============================================================================

/**
 * Returns the full list of categories: predefined + user-defined custom ones.
 * @returns {string[]}
 */
function getAllCategories() {
  return [...PREDEFINED_CATEGORIES, ...state.customCategories];
}

/**
 * Validates and adds a new custom category.
 * Shows an inline error if validation fails.
 * Persists the updated list to localStorage and refreshes the category dropdown.
 * Disables the input and shows the max-reached message when 50 custom categories exist.
 * @param {string} name
 */
function addCustomCategory(name) {
  const allCategories = getAllCategories();
  const errorMsg = validateCustomCategory(name, allCategories);

  if (errorMsg !== null) {
    showError('custom-cat', errorMsg);
    return;
  }

  const trimmed = name.trim();
  state.customCategories.push(trimmed);
  storageSet('ebv_custom_categories', state.customCategories);
  renderCategoryDropdown();

  if (state.customCategories.length >= 50) {
    const input = document.getElementById('custom-cat-input');
    if (input) input.disabled = true;

    const maxMsg = document.getElementById('custom-cat-max-msg');
    if (maxMsg) maxMsg.removeAttribute('hidden');
  }
}

// =============================================================================
// SPENDING LIMIT MODULE
// =============================================================================

/**
 * Iterates all rendered transaction rows and applies or removes the
 * 'over-limit' CSS class based on the current spending limit.
 * A row is highlighted when state.spendingLimit is set and the transaction
 * amount strictly exceeds it.
 */
function applySpendingLimitHighlights() {
  const rows = document.querySelectorAll('#transaction-list li[data-id]');

  rows.forEach(li => {
    const id = li.dataset.id;
    const tx = state.transactions.find(t => t.id === id);
    const amount = tx ? tx.amount : null;

    if (amount !== null && state.spendingLimit !== null && amount > state.spendingLimit) {
      li.classList.add('over-limit');
    } else {
      li.classList.remove('over-limit');
    }
  });
}

/**
 * Validates and saves a new spending limit.
 * Shows an inline error if validation fails.
 * Persists the limit, applies highlights to existing rows, and updates the display.
 * @param {string|number} value
 */
function saveSpendingLimit(value) {
  const errorMsg = validateSpendingLimit(value);

  if (errorMsg !== null) {
    showError('limit', errorMsg);
    return;
  }

  clearError('limit');
  state.spendingLimit = Math.round(parseFloat(value) * 100) / 100;
  storageSet('ebv_spending_limit', state.spendingLimit);
  applySpendingLimitHighlights();
  renderLimitDisplay();
}

/**
 * Clears the current spending limit.
 * Removes all over-limit highlights from transaction rows, updates the display,
 * persists the null value, and clears the limit input field.
 */
function clearSpendingLimit() {
  state.spendingLimit = null;
  storageSet('ebv_spending_limit', null);
  clearError('limit');

  const rows = document.querySelectorAll('#transaction-list li');
  rows.forEach(li => li.classList.remove('over-limit'));

  renderLimitDisplay();

  const limitInput = document.getElementById('limit-input');
  if (limitInput) limitInput.value = '';
}

// =============================================================================
// CHART MODULE
// =============================================================================

const CHART_COLORS = [
  '#e6194b', // red
  '#3cb44b', // green
  '#ffe119', // yellow
  '#4363d8', // blue
  '#f58231', // orange
  '#911eb4', // purple
  '#42d4f4', // cyan
  '#f032e6', // magenta
  '#bfef45', // lime
  '#fabed4', // pink
  '#469990', // teal
  '#dcbeff'  // lavender
];

/**
 * Aggregates state.transactions by category, computes percentages, and
 * returns the data needed to render the pie chart.
 *
 * Categories with a total amount ≤ 0 are excluded.
 * Labels are formatted as "${category} ${pct}%" where pct is rounded to the
 * nearest integer.
 * Colors cycle through CHART_COLORS.
 *
 * @returns {{ labels: string[], data: number[], backgroundColors: string[] }}
 */
function buildChartData() {
  // Aggregate totals per category
  const totals = {};
  state.transactions.forEach(tx => {
    if (!totals[tx.category]) {
      totals[tx.category] = 0;
    }
    totals[tx.category] += tx.amount;
  });

  // Filter out categories with total ≤ 0
  const categories = Object.keys(totals).filter(cat => totals[cat] > 0);

  if (categories.length === 0) {
    return { labels: [], data: [], backgroundColors: [] };
  }

  // Compute grand total
  const grandTotal = categories.reduce((sum, cat) => sum + totals[cat], 0);

  const labels = [];
  const data = [];
  const backgroundColors = [];

  categories.forEach((cat, index) => {
    const catTotal = totals[cat];
    const pct = Math.round((catTotal / grandTotal) * 100);
    labels.push(`${cat} ${pct}%`);
    data.push(catTotal);
    backgroundColors.push(CHART_COLORS[index % CHART_COLORS.length]);
  });

  return { labels, data, backgroundColors };
}

/**
 * Creates a new Chart.js pie chart on the #spending-chart canvas and stores
 * the instance in state.chartInstance.
 * Should be called once during app initialisation.
 */
function initChart() {
  const canvas = document.getElementById('spending-chart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  state.chartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: [],
      datasets: [
        {
          data: [],
          backgroundColor: []
        }
      ]
    },
    options: {
      plugins: {
        legend: {
          display: true
        }
      }
    }
  });
}

/**
 * Rebuilds the pie chart data from the current state.
 * If there is no data to display, hides the canvas and shows #chart-empty-msg.
 * Otherwise shows the canvas, hides the empty message, and updates the chart.
 */
function updateChart() {
  const { labels, data, backgroundColors } = buildChartData();

  const canvas = document.getElementById('spending-chart');
  const emptyMsg = document.getElementById('chart-empty-msg');

  if (labels.length === 0) {
    // No data — hide chart, show empty message
    if (canvas) canvas.setAttribute('hidden', '');
    if (emptyMsg) emptyMsg.removeAttribute('hidden');
    return;
  }

  // Data available — show chart, hide empty message
  if (canvas) canvas.removeAttribute('hidden');
  if (emptyMsg) emptyMsg.setAttribute('hidden', '');

  if (state.chartInstance) {
    state.chartInstance.data.labels = labels;
    state.chartInstance.data.datasets[0].data = data;
    state.chartInstance.data.datasets[0].backgroundColor = backgroundColors;
    state.chartInstance.update();
  }
}

// =============================================================================
// INIT MODULE
// =============================================================================

/**
 * Synchronously reads the stored theme from localStorage and applies the
 * correct CSS class to document.body before any render calls.
 * Prevents flash-of-unstyled-content (FOUC) on page load.
 */
function applyThemeImmediately() {
  try {
    const raw = localStorage.getItem('ebv_theme');
    const theme = JSON.parse(raw);
    document.body.className = theme === 'dark' ? 'dark-mode' : 'light-mode';
  } catch (e) {
    document.body.className = 'light-mode';
  }
}

/**
 * Reads all five persisted state keys from localStorage, validates and
 * sanitizes each value, and populates the in-memory state object.
 * If localStorage is unavailable, initializes all fields to defaults and
 * shows a persistent warning banner.
 */
function loadState() {
  if (!storageAvailable()) {
    state.transactions     = [];
    state.customCategories = [];
    state.sortPreference   = 'default';
    state.spendingLimit    = null;
    state.theme            = 'light';
    showWarningBanner('Local Storage is unavailable. Your data will not be saved between sessions.');
    return;
  }

  // --- ebv_transactions ---
  const rawTransactions = storageGet(STORAGE_KEYS.transactions);
  if (Array.isArray(rawTransactions)) {
    state.transactions = rawTransactions.filter(tx =>
      tx !== null &&
      typeof tx === 'object' &&
      typeof tx.id        === 'string' &&
      typeof tx.name      === 'string' &&
      typeof tx.amount    === 'number' && tx.amount > 0 &&
      typeof tx.category  === 'string' &&
      typeof tx.timestamp === 'string'
    );
  } else {
    state.transactions = [];
  }

  // --- ebv_custom_categories ---
  const rawCustomCats = storageGet(STORAGE_KEYS.customCategories);
  if (Array.isArray(rawCustomCats)) {
    const filtered = rawCustomCats.filter(c => typeof c === 'string');
    state.customCategories = filtered.slice(0, 50);
  } else {
    state.customCategories = [];
  }

  // --- ebv_sort_preference ---
  const validSortPrefs = ['default', 'amount-asc', 'amount-desc', 'category-az'];
  const rawSort = storageGet(STORAGE_KEYS.sortPreference);
  state.sortPreference = validSortPrefs.includes(rawSort) ? rawSort : 'default';

  // --- ebv_spending_limit ---
  const rawLimit = storageGet(STORAGE_KEYS.spendingLimit);
  if (rawLimit === null || (typeof rawLimit === 'number' && isFinite(rawLimit) && rawLimit > 0)) {
    state.spendingLimit = rawLimit;
  } else {
    state.spendingLimit = null;
  }

  // --- ebv_theme ---
  const rawTheme = storageGet(STORAGE_KEYS.theme);
  state.theme = (rawTheme === 'light' || rawTheme === 'dark') ? rawTheme : 'light';
}

/**
 * Attaches all DOM event listeners for the application.
 * Uses event delegation where appropriate (transaction list delete buttons).
 */
function wireEventListeners() {
  // --- Transaction form submit ---
  const form = document.getElementById('transaction-form');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const nameInput     = document.getElementById('item-name');
      const amountInput   = document.getElementById('item-amount');
      const categoryInput = document.getElementById('item-category');

      const nameVal     = nameInput     ? nameInput.value     : '';
      const amountVal   = amountInput   ? amountInput.value   : '';
      const categoryVal = categoryInput ? categoryInput.value : '';

      const nameError     = validateName(nameVal);
      const amountError   = validateAmount(amountVal);
      const categoryError = validateCategory(categoryVal, getAllCategories());

      // Show or clear each field's error
      if (nameError)     { showError('item-name',     nameError);     }
      else               { clearError('item-name');                    }

      if (amountError)   { showError('item-amount',   amountError);   }
      else               { clearError('item-amount');                  }

      if (categoryError) { showError('item-category', categoryError); }
      else               { clearError('item-category');               }

      if (!nameError && !amountError && !categoryError) {
        addTransaction(nameVal, amountVal, categoryVal);
        form.reset();
      }
    });
  }

  // --- Transaction list — delete button (event delegation) ---
  const txList = document.getElementById('transaction-list');
  if (txList) {
    txList.addEventListener('click', function (event) {
      if (event.target.matches('.delete-btn')) {
        deleteTransaction(event.target.dataset.id);
      }
    });
  }

  // --- Sort buttons ---
  const sortButtons = document.querySelectorAll('.sort-btn');
  sortButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      state.sortPreference = button.dataset.sort;
      const saved = storageSet(STORAGE_KEYS.sortPreference, state.sortPreference);
      if (!saved) {
        showWarningBanner('Your change could not be saved. Storage may be full.');
      }
      renderTransactionList();
    });
  });

  // --- Spending limit save ---
  const limitSaveBtn = document.getElementById('limit-save');
  if (limitSaveBtn) {
    limitSaveBtn.addEventListener('click', function () {
      const limitInput = document.getElementById('limit-input');
      saveSpendingLimit(limitInput ? limitInput.value : '');
    });
  }

  // --- Spending limit clear ---
  const limitClearBtn = document.getElementById('limit-clear');
  if (limitClearBtn) {
    limitClearBtn.addEventListener('click', function () {
      clearSpendingLimit();
    });
  }

  // --- Custom category save ---
  const customCatSaveBtn = document.getElementById('custom-cat-save');
  if (customCatSaveBtn) {
    customCatSaveBtn.addEventListener('click', function () {
      const customCatInput = document.getElementById('custom-cat-input');
      const prevLength = state.customCategories.length;
      addCustomCategory(customCatInput ? customCatInput.value : '');
      // If the category was successfully added (length increased), clear the input
      if (state.customCategories.length > prevLength) {
        if (customCatInput) customCatInput.value = '';
        clearError('custom-cat');
      }
    });
  }

  // --- Theme toggle ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      document.body.className = state.theme === 'dark' ? 'dark-mode' : 'light-mode';
      themeToggleBtn.textContent = state.theme === 'dark'
        ? 'Switch to Light Mode'
        : 'Switch to Dark Mode';
      storageSet(STORAGE_KEYS.theme, state.theme);
    });
  }
}

/**
 * Application entry point.
 * Applies the stored theme immediately to prevent FOUC, loads persisted state,
 * performs the initial render of all UI regions, and wires all event listeners.
 */
function init() {
  // 1. Apply theme before any render to prevent FOUC
  applyThemeImmediately();

  // 2. Load and validate persisted state
  loadState();

  // 3. Initial renders
  renderCategoryDropdown();
  renderTransactionList();
  renderBalance();
  initChart();
  updateChart();
  renderSummary();
  renderLimitDisplay();

  // 4. Wire all event listeners
  wireEventListeners();

  // 5. Restore #limit-input value if a spending limit is set
  if (state.spendingLimit !== null) {
    const limitInput = document.getElementById('limit-input');
    if (limitInput) limitInput.value = state.spendingLimit;
  }

  // 6. Restore custom category max-reached UI if at capacity
  if (state.customCategories.length >= 50) {
    const customCatInput = document.getElementById('custom-cat-input');
    if (customCatInput) customCatInput.disabled = true;

    const maxMsg = document.getElementById('custom-cat-max-msg');
    if (maxMsg) maxMsg.removeAttribute('hidden');
  }

  // 7. Set theme-toggle button text to reflect current theme
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.textContent = state.theme === 'dark'
      ? 'Switch to Light Mode'
      : 'Switch to Dark Mode';
  }
}

// Bootstrap the application once the DOM is fully parsed
document.addEventListener('DOMContentLoaded', init);
