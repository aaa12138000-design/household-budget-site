// Hearth Ledger: wiring. Hash routing between the five pages, the month
// switcher, and every form and button. The views in views.js do the drawing;
// this file only decides what happens when.

let currentMonthKey = '';

const ROUTES = {
  '#/': 'overview',
  '#/transactions': 'transactions',
  '#/budget': 'budget',
  '#/goals': 'goals',
  '#/guide': 'guide',
};

function todayKey() {
  const now = new Date();
  return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
}

function todayIso() {
  const now = new Date();
  return isoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function showPage(page) {
  document.getElementById('month-label').textContent = monthLabel(currentMonthKey);
  for (const key of Object.keys(ROUTES)) {
    const section = document.getElementById('page-' + ROUTES[key]);
    if (section) section.hidden = ROUTES[key] !== page;
  }
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.getAttribute('data-nav') === page);
  }
  if (page === 'overview') renderOverview(currentMonthKey);
  if (page === 'transactions') renderTransactions(currentMonthKey);
  if (page === 'budget') renderBudget(currentMonthKey);
  if (page === 'goals') renderGoals();
  if (page === 'guide') renderGuide();
  window.scrollTo(0, 0);
}

function route() {
  const hash = location.hash || '#/';
  const page = ROUTES[hash] || 'overview';
  showPage(page);
}

function fillCategorySelect(select, type) {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  select.innerHTML = list.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('');
}

function init() {
  loadState();
  currentMonthKey = todayKey();
  if (state.transactions.length === 0 && state.goals.length === 0 && Object.keys(state.budgets).length === 0) {
    const now = new Date();
    seedExample('rivera', now.getFullYear(), now.getMonth());
  }

  // Month switcher.
  document.getElementById('month-prev').addEventListener('click', () => {
    currentMonthKey = shiftMonth(currentMonthKey, -1);
    route();
  });
  document.getElementById('month-next').addEventListener('click', () => {
    currentMonthKey = shiftMonth(currentMonthKey, 1);
    route();
  });

  // Example households and starting over.
  for (const btn of document.querySelectorAll('[data-example]')) {
    btn.addEventListener('click', () => {
      const now = new Date();
      seedExample(btn.getAttribute('data-example'), now.getFullYear(), now.getMonth());
      currentMonthKey = todayKey();
      route();
    });
  }
  document.getElementById('clear-data').addEventListener('click', () => {
    if (window.confirm('Clear everything and start with a blank household?')) {
      clearAll();
      currentMonthKey = todayKey();
      route();
    }
  });

  // Add-transaction form.
  const txForm = document.getElementById('tx-form');
  const txType = document.getElementById('tx-type');
  const txCategory = document.getElementById('tx-category');
  const txDate = document.getElementById('tx-date');
  fillCategorySelect(txCategory, txType.value);
  txDate.value = todayIso();
  txType.addEventListener('change', () => fillCategorySelect(txCategory, txType.value));
  txForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const added = addTransaction({
      date: txDate.value,
      type: txType.value,
      category: txCategory.value,
      desc: document.getElementById('tx-desc').value,
      amount: document.getElementById('tx-amount').value,
    });
    if (!added) return;
    txForm.reset();
    txDate.value = todayIso();
    fillCategorySelect(txCategory, txType.value);
    currentMonthKey = monthKeyOf(added.date);
    location.hash = '#/transactions';
    renderTransactions(currentMonthKey);
    document.getElementById('tx-added').textContent = 'Added ' + money(added.amount) + ' — ' + added.desc + '.';
  });

  // Transaction filters.
  for (const id of ['filter-type', 'filter-category', 'filter-search']) {
    document.getElementById(id).addEventListener('input', () => renderTransactions(currentMonthKey));
  }
  document.getElementById('filter-category').innerHTML =
    '<option value="all">All categories</option>' +
    EXPENSE_CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') +
    INCOME_CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('');

  // Delete a transaction (delegated from the table body).
  document.getElementById('tx-table-body').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-delete-txn]');
    if (!btn) return;
    deleteTransaction(btn.getAttribute('data-delete-txn'));
    renderTransactions(currentMonthKey);
  });

  // Export the shown month as CSV.
  document.getElementById('export-csv').addEventListener('click', () => {
    const blob = new Blob([transactionsCsv(currentMonthKey)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hearth-ledger-' + currentMonthKey + '.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Budget amounts (delegated; change fires when an input is left).
  document.getElementById('budget-rows').addEventListener('change', (event) => {
    const input = event.target.closest('[data-budget]');
    if (!input) return;
    setBudget(input.getAttribute('data-budget'), input.value);
    renderBudget(currentMonthKey);
  });

  // Add-goal form.
  document.getElementById('goal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const added = addGoal({
      name: document.getElementById('goal-name').value,
      target: document.getElementById('goal-target').value,
      saved: document.getElementById('goal-saved').value,
      monthly: document.getElementById('goal-monthly').value,
    });
    if (!added) return;
    event.target.reset();
    renderGoals();
    renderOverview(currentMonthKey);
  });

  // Goal cards: contributions and deletes (delegated).
  document.getElementById('goals-list').addEventListener('submit', (event) => {
    const form = event.target.closest('[data-contribute]');
    if (!form) return;
    event.preventDefault();
    const amount = form.querySelector('input').value;
    if (addContribution(form.getAttribute('data-contribute'), amount)) {
      renderGoals();
    }
  });
  document.getElementById('goals-list').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-delete-goal]');
    if (!btn) return;
    deleteGoal(btn.getAttribute('data-delete-goal'));
    renderGoals();
  });

  // 50/30/20 calculator.
  const splitIncome = document.getElementById('split-income');
  const income = monthTotals(currentMonthKey).income;
  splitIncome.value = income > 0 ? income : 6400;
  splitIncome.addEventListener('input', () => renderGuide());

  window.addEventListener('hashchange', route);
  route();
}

document.addEventListener('DOMContentLoaded', init);
