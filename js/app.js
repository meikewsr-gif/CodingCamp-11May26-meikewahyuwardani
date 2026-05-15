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
