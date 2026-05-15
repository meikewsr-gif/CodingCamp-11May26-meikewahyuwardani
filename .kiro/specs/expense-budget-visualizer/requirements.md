# Requirements Document

## Introduction

The Expense and Budget Visualizer is a client-side web application that allows users to track personal expenses, categorize spending, and visualize their budget distribution through interactive charts. The app runs entirely in the browser using HTML, CSS, and Vanilla JavaScript, with all data persisted via the browser's Local Storage API. It requires no backend server and can be used as a standalone web page or browser extension.

## Glossary

- **App**: The Expense and Budget Visualizer web application
- **Transaction**: A single expense entry consisting of a name, amount, and category
- **Category**: A label grouping transactions (e.g., Food, Transport, Fun, Gym, Utility Costs, Tax, or a user-defined custom category)
- **Balance**: The running total of all transaction amounts currently stored
- **Chart**: The pie chart displaying spending distribution by category
- **Spending Limit**: A user-defined threshold amount; transactions exceeding it are visually highlighted
- **Local Storage**: The browser's built-in client-side key-value storage API
- **Transaction_List**: The scrollable UI component displaying all stored transactions
- **Input_Form**: The UI form used to enter new transaction data
- **Summary_View**: The monthly breakdown view showing transactions grouped by month

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill in a form with an item name, amount, and category, so that I can record a new expense.

#### Acceptance Criteria

1. THE Input_Form SHALL provide three fields: Item Name (single-line text input), Amount (numeric input accepting decimals up to 2 decimal places), and Category (a `<select>` dropdown populated from the predefined and custom category lists).
2. THE Input_Form SHALL include the following predefined categories in the Category dropdown, in this order: Food, Transport, Fun, Gym, Utility Costs, and Tax.
3. WHEN the user submits the Input_Form with all fields filled and a valid positive numeric amount (greater than 0, up to 2 decimal places, maximum value 999,999,999.99), THE App SHALL add the transaction to the Transaction_List, assign it a unique ID and the current date/time timestamp, and persist it to Local Storage.
4. WHEN the user submits the Input_Form with one or more empty fields, THE Input_Form SHALL display an inline validation error message adjacent to each empty field indicating that the field is required, and SHALL NOT add any transaction.
5. WHEN the user submits the Input_Form with a non-numeric, zero, or negative amount, THE Input_Form SHALL display an inline validation error message adjacent to the Amount field stating that the amount must be a positive number greater than 0, and SHALL NOT add any transaction.
6. WHEN a transaction is successfully added, THE Input_Form SHALL clear all fields and reset to its default state, ready for the next entry.

---

### Requirement 2: View and Delete Transactions

**User Story:** As a user, I want to see all my recorded transactions in a scrollable list and remove ones I no longer need, so that I can keep my expense history accurate.

#### Acceptance Criteria

1. THE Transaction_List SHALL display all stored transactions, each row showing the item name, formatted amount (2 decimal places with currency symbol), category label, and a delete button.
2. WHILE the number of transactions exceeds the visible height of the Transaction_List container, THE Transaction_List container SHALL have a fixed maximum height with `overflow-y: scroll` (or equivalent) so the user can scroll to see all items without the page layout shifting.
3. WHEN the user clicks the delete button on a transaction row, THE App SHALL remove that specific transaction from the Transaction_List DOM and from Local Storage within 100 milliseconds of the click.
4. WHEN all transactions are deleted, THE Transaction_List SHALL display a visible empty-state message (e.g., "No transactions yet. Add one above.") in place of the list.
5. WHEN the App loads, THE Transaction_List SHALL render all transactions retrieved from Local Storage before the first user interaction is possible.

---

### Requirement 3: Display Total Balance

**User Story:** As a user, I want to see my total spending at the top of the page, so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE App SHALL display the total Balance in a dedicated, visually prominent element positioned at the top of the main content area, formatted as a currency value with 2 decimal places and a currency symbol (e.g., "$1,234.56").
2. WHEN a transaction is added, THE App SHALL recalculate the Balance as the sum of all transaction amounts and update the displayed value within 100 milliseconds, without requiring a page reload.
3. WHEN a transaction is deleted, THE App SHALL recalculate the Balance as the sum of all remaining transaction amounts and update the displayed value within 100 milliseconds, without requiring a page reload.
4. WHEN no transactions exist, THE App SHALL display a Balance of "$0.00" (or the equivalent formatted zero value).
5. THE Balance calculation SHALL use floating-point arithmetic rounded to 2 decimal places to avoid display of rounding artifacts (e.g., "$0.30" not "$0.30000000000000004").

---

### Requirement 4: Visualize Spending by Category

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going at a glance.

#### Acceptance Criteria

1. THE App SHALL render a pie chart showing the proportional spending distribution across all categories whose total transaction amount is greater than zero; categories with a net-zero total SHALL be excluded from the chart.
2. WHEN a transaction is added, THE App SHALL update the Chart to reflect the new distribution within 500 milliseconds, without requiring a page reload.
3. WHEN a transaction is deleted, THE App SHALL update the Chart to reflect the revised distribution within 500 milliseconds, without requiring a page reload.
4. WHEN no transactions exist, THE App SHALL display a visible placeholder message (e.g., "No data to display") in the Chart area instead of rendering an empty or broken chart.
5. THE App SHALL use Chart.js (loaded via CDN) to render the Chart.
6. EACH slice of the Chart SHALL display a label showing the category name and its percentage of total spending (e.g., "Food 35%"), so that the chart is interpretable without a separate legend.

---

### Requirement 5: Manage Custom Categories

**User Story:** As a user, I want to add my own spending categories beyond the defaults, so that I can tailor the app to my personal expense types.

#### Acceptance Criteria

1. THE App SHALL provide a dedicated UI control (text input + submit button) that allows the user to define and save a new custom Category name.
2. WHEN the user saves a custom Category name that is between 1 and 50 non-whitespace characters (after trimming leading/trailing whitespace), THE App SHALL append it to the Category dropdown in the Input_Form and persist the updated custom category list to Local Storage.
3. WHEN the user saves an empty string or a string consisting only of whitespace, THE App SHALL display an inline validation error adjacent to the custom category input and SHALL NOT add the entry.
4. WHEN the user saves a Category name that matches an existing category (case-insensitive comparison, after trimming), THE App SHALL display an inline validation error indicating the category already exists and SHALL NOT add the duplicate.
5. WHEN the total number of custom categories reaches 50, THE App SHALL disable the custom category input and display a message indicating the maximum number of custom categories has been reached.
6. WHEN the App loads, THE App SHALL restore all previously saved custom categories from Local Storage and add them to the Category dropdown before the first user interaction is possible.

---

### Requirement 6: Monthly Summary View

**User Story:** As a user, I want to view a summary of my expenses grouped by month, so that I can track my spending trends over time.

#### Acceptance Criteria

1. THE App SHALL provide a Summary_View that groups transactions by calendar month and year (e.g., "May 2026"), displayed in descending chronological order (most recent month first).
2. WHEN the user navigates to the Summary_View, THE App SHALL display, for each month group: the month-year label, the sum of all transaction amounts for that month (formatted as a currency value with 2 decimal places), and the individual transactions for that month sorted by date descending.
3. WHEN no transactions exist for a given month, THE App SHALL NOT display that month group in the Summary_View.
4. WHEN a transaction is added or deleted, THE App SHALL recalculate the affected month's total and re-render the Summary_View (both the transaction list and the monthly total) without requiring a page reload.

---

### Requirement 7: Sort Transactions

**User Story:** As a user, I want to sort my transaction list by amount or category, so that I can quickly find and review specific expenses.

#### Acceptance Criteria

1. THE App SHALL provide sort controls allowing the user to sort the Transaction_List by: Amount Ascending, Amount Descending, or Category Alphabetical (A–Z).
2. WHEN the user selects a sort option, THE App SHALL reorder the Transaction_List within 100 milliseconds according to the selected criterion; transactions with equal sort values SHALL be ordered by date descending as a tiebreaker.
3. WHEN a new transaction is added while a sort is active, THE App SHALL insert the new transaction in the correct sorted position (applying the same tiebreaker rule from criterion 2) within 100 milliseconds.
4. WHEN the App loads, THE App SHALL read the persisted sort preference from Local Storage and apply it to the Transaction_List before the first user interaction; IF no valid sort preference is found in Local Storage, THE App SHALL default to insertion order (most recent first).
5. IF writing the sort preference to Local Storage fails, THE App SHALL continue to apply the selected sort for the current session and display a non-blocking warning that the preference could not be saved.

---

### Requirement 8: Spending Limit Highlight

**User Story:** As a user, I want to set a spending limit and see transactions that exceed it highlighted, so that I can quickly identify overspending.

#### Acceptance Criteria

1. THE App SHALL provide a numeric input field and a save button that allow the user to enter and save a Spending Limit, as well as a clear/remove button to remove the current Spending Limit.
2. WHEN the user saves a valid Spending Limit (a positive number greater than 0, up to 2 decimal places, maximum 999,999,999.99), THE App SHALL persist it to Local Storage and immediately apply highlight evaluation to all transactions.
3. WHILE a Spending Limit is set, THE App SHALL apply a visually distinct CSS class (e.g., a colored border or background) to every transaction row whose amount is strictly greater than the Spending Limit.
4. WHEN the Spending Limit is updated to a new valid value, THE App SHALL remove the highlight class from all rows and re-apply it only to rows whose amount is strictly greater than the new Spending Limit, without requiring a page reload.
5. WHEN the user saves a non-numeric, zero, or negative Spending Limit, THE App SHALL display an inline validation error adjacent to the Spending Limit input and SHALL NOT update the stored Spending Limit.
6. WHEN the user clears the Spending Limit, THE App SHALL remove the highlight class from all transaction rows, delete the Spending Limit from Local Storage, and leave the Spending Limit input empty.

---

### Requirement 9: Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light display modes, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a clearly labeled toggle control (e.g., a button or checkbox labeled "Dark Mode" / "Light Mode") that switches the UI between dark mode and light mode.
2. WHEN the user activates the toggle, THE App SHALL apply the selected color scheme to all UI elements by adding or removing a CSS class on the `<body>` or root element, within 100 milliseconds and without a page reload.
3. THE App SHALL persist the user's mode preference ("dark" or "light") to Local Storage under a dedicated key whenever the toggle is activated.
4. WHEN the App loads, THE App SHALL read the mode preference from Local Storage and apply the corresponding CSS class to the `<body>` element before the browser renders any visible content, to prevent a flash of unstyled content (FOUC).
5. IF no mode preference is found in Local Storage, THE App SHALL default to light mode.

---

### Requirement 10: Data Persistence and Restore

**User Story:** As a user, I want my data to be saved automatically, so that my transactions and settings are still available when I reopen the app.

#### Acceptance Criteria

1. WHEN any of the following change — transactions list, custom categories, sort preference, Spending Limit, or mode preference — THE App SHALL write the updated value to its corresponding Local Storage key before the next user interaction is possible.
2. WHEN the App loads, THE App SHALL read all stored data from Local Storage and restore the full application state (transactions, custom categories, sort preference, Spending Limit, and mode preference) before displaying the UI.
3. IF Local Storage is unavailable (e.g., private browsing with storage blocked) or a stored value cannot be parsed as valid JSON, THEN THE App SHALL initialize with an empty state (zero transactions, built-in categories only, default sort order, no Spending Limit, light mode) and display a non-blocking warning banner informing the user that data could not be loaded.
4. IF a write to Local Storage fails (e.g., storage quota exceeded), THE App SHALL display a non-blocking warning message informing the user that the change could not be saved, without discarding the in-memory state or reverting the UI.
5. IF a specific stored field is present but unrecognizable (e.g., unexpected data type or schema mismatch), THE App SHALL discard only that field, substitute its default value, and continue loading the remaining fields normally.

---

### Requirement 11: Technical and Structural Constraints

**User Story:** As a developer, I want the codebase to follow a clean, minimal structure, so that the project is easy to maintain and extend.

#### Acceptance Criteria

1. THE App SHALL be implemented using only HTML, CSS, and Vanilla JavaScript with no frontend frameworks (e.g., no React, Vue, or Angular); the only permitted external dependency is a chart library (Chart.js) loaded via CDN.
2. THE App SHALL contain exactly one CSS file located in a `css/` directory and exactly one JavaScript file located in a `js/` directory.
3. THE App SHALL function correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari, meaning: no uncaught JavaScript errors are thrown during normal use, and all features described in Requirements 1–10 are accessible and operable.
4. THE App SHALL load and become interactive (all UI controls responsive to user input) in under 3 seconds on a connection with at least 10 Mbps download speed, measured from navigation start to the first user interaction being possible.
5. WHEN the user interacts with any UI control (add, delete, sort, toggle, spending limit save), THE App SHALL produce a visible DOM update reflecting the change within 100 milliseconds of the interaction event.
