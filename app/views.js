// Hearth Ledger: views. Each page is rendered from the state in store.js;
// nothing here fetches anything, and every number shown comes from the
// household's own transactions, budgets and goals.

const fmtMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const fmtPct = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 0 });

function money(n) {
  return fmtMoney.format(Number(n) || 0);
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function categoryById(id) {
  return EXPENSE_CATEGORIES.find((c) => c.id === id)
    || INCOME_CATEGORIES.find((c) => c.id === id)
    || { id, name: id, color: '#9a9a8c' };
}

function monthNameShort(dateStr) {
  const parts = dateStr.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return names[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
}

// --- Overview ----------------------------------------------------------------

function renderOverview(monthKey) {
  const totals = monthTotals(monthKey);
  const rate = totals.income > 0 ? totals.left / totals.income : 0;
  const cards = document.getElementById('summary-cards');
  cards.innerHTML =
    summaryCard('Income', money(totals.income), 'Money coming in this month') +
    summaryCard('Spending', money(totals.spending), 'Money going out this month') +
    summaryCard('Left to save', money(totals.left), totals.left < 0 ? 'Spending is above income' : 'Income minus spending', totals.left < 0 ? 'bad' : 'good') +
    summaryCard('Savings rate', fmtPct.format(Math.max(0, rate)), totals.income > 0 ? 'Share of income not spent' : 'Add income to see your rate', '');
  document.getElementById('household-label').textContent =
    state.householdLabel ? state.householdLabel + ' · example data' : 'Your household';

  const byCat = categoryTotals(monthKey);
  const slices = EXPENSE_CATEGORIES
    .filter((c) => (byCat[c.id] || 0) > 0)
    .map((c) => ({ label: c.name, value: byCat[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  drawDonut(document.getElementById('donut'), slices);
  document.getElementById('donut-legend').innerHTML = slices.length
    ? slices.map((s) => legendRow(s)).join('')
    : '<p class="muted">No spending recorded this month yet.</p>';

  const rows = EXPENSE_CATEGORIES
    .filter((c) => (state.budgets[c.id] || 0) > 0 || (byCat[c.id] || 0) > 0)
    .map((c) => ({ label: c.name, spent: byCat[c.id] || 0, budget: state.budgets[c.id] || 0, color: c.color }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6);
  const bars = document.getElementById('budget-bars');
  bars.style.height = Math.max(120, rows.length * 30 + 16) + 'px';
  drawBudgetBars(bars, rows);

  const strip = document.getElementById('goals-strip');
  strip.innerHTML = state.goals.length
    ? state.goals.map((g) => goalStripCard(g)).join('')
    : '<p class="muted">No savings goals yet. <a href="#/goals">Set your first goal</a>.</p>';

  const recent = transactionsForMonth(monthKey).slice(0, 5);
  document.getElementById('recent-list').innerHTML = recent.length
    ? recent.map((t) => txnRow(t)).join('')
    : '<p class="muted">No transactions this month yet. <a href="#/transactions">Add one</a>.</p>';
}

function summaryCard(label, value, note, tone) {
  return '<div class="card stat ' + (tone || '') + '"><div class="stat-label">' + label +
    '</div><div class="stat-value">' + value + '</div><div class="stat-note">' + note + '</div></div>';
}

function legendRow(s) {
  return '<div class="legend-row"><span class="swatch" style="background:' + s.color + '"></span>' +
    '<span class="legend-name">' + esc(s.label) + '</span><span class="legend-value">' + money(s.value) + '</span></div>';
}

function goalStripCard(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  const months = monthsToGoal(g);
  return '<div class="goal-strip"><div class="goal-strip-top"><strong>' + esc(g.name) + '</strong>' +
    '<span>' + money(g.saved) + ' of ' + money(g.target) + ' · ' + pct + '%</span></div>' +
    '<div class="bar"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
    '<div class="muted small">' + (months === 0 ? 'Reached — well done.' : months === null ? 'Set a monthly amount to see when it lands.' : 'About ' + months + ' month' + (months === 1 ? '' : 's') + ' to go at ' + money(g.monthly) + ' a month.') + '</div></div>';
}

function txnRow(t) {
  const cat = categoryById(t.category);
  const sign = t.type === 'income' ? '+' : '−';
  return '<div class="txn"><span class="swatch" style="background:' + cat.color + '"></span>' +
    '<span class="txn-desc">' + esc(t.desc) + '</span>' +
    '<span class="muted">' + esc(cat.name) + ' · ' + monthNameShort(t.date) + '</span>' +
    '<span class="txn-amount ' + t.type + '">' + sign + money(t.amount) + '</span></div>';
}

// --- Transactions ------------------------------------------------------------

function renderTransactions(monthKey) {
  const typeFilter = document.getElementById('filter-type').value;
  const catFilter = document.getElementById('filter-category').value;
  const query = document.getElementById('filter-search').value.trim().toLowerCase();
  let list = transactionsForMonth(monthKey);
  if (typeFilter !== 'all') list = list.filter((t) => t.type === typeFilter);
  if (catFilter !== 'all') list = list.filter((t) => t.category === catFilter);
  if (query) list = list.filter((t) => t.desc.toLowerCase().includes(query) || categoryById(t.category).name.toLowerCase().includes(query));
  let income = 0;
  let spending = 0;
  for (const t of list) {
    if (t.type === 'income') income += t.amount;
    else spending += t.amount;
  }
  document.getElementById('tx-totals').textContent =
    list.length + ' transaction' + (list.length === 1 ? '' : 's') + ' · in ' + money(income) + ' · out ' + money(spending);
  const body = document.getElementById('tx-table-body');
  body.innerHTML = list.length
    ? list.map((t) => txnTableRow(t)).join('')
    : '<tr><td colspan="5" class="muted">Nothing matches. Try a different filter, or add a transaction above.</td></tr>';
}

function txnTableRow(t) {
  const cat = categoryById(t.category);
  return '<tr><td>' + t.date + '</td><td>' + esc(t.desc) + '</td><td>' + esc(cat.name) + '</td>' +
    '<td class="num ' + t.type + '">' + (t.type === 'income' ? '+' : '−') + money(t.amount) + '</td>' +
    '<td><button class="link-btn" data-delete-txn="' + t.id + '" type="button">Delete</button></td></tr>';
}

function transactionsCsv(monthKey) {
  const rows = [['date', 'type', 'category', 'description', 'amount']];
  for (const t of transactionsForMonth(monthKey)) {
    rows.push([t.date, t.type, categoryById(t.category).name, '"' + t.desc.replace(/"/g, '""') + '"', t.amount.toFixed(2)]);
  }
  return rows.map((r) => r.join(',')).join('\n') + '\n';
}

// --- Budget ------------------------------------------------------------------

function renderBudget(monthKey) {
  const byCat = categoryTotals(monthKey);
  const total = totalBudget();
  const spent = monthTotals(monthKey).spending;
  const over = EXPENSE_CATEGORIES.filter((c) => (byCat[c.id] || 0) > (state.budgets[c.id] || 0) && (state.budgets[c.id] || 0) > 0).length;
  document.getElementById('budget-total').innerHTML =
    'Planned spending <strong>' + money(total) + '</strong> a month · spent so far <strong>' + money(spent) + '</strong>' +
    (over ? ' · <strong class="bad-text">' + over + ' categor' + (over === 1 ? 'y' : 'ies') + ' over budget</strong>' : ' · nothing over budget');
  document.getElementById('budget-rows').innerHTML = EXPENSE_CATEGORIES.map((c) => {
    const spentAmt = byCat[c.id] || 0;
    const planned = state.budgets[c.id] || 0;
    const pct = planned > 0 ? Math.min(100, Math.round((spentAmt / planned) * 100)) : 0;
    const isOver = planned > 0 && spentAmt > planned;
    return '<div class="budget-row"><label for="budget-' + c.id + '"><span class="swatch" style="background:' + c.color + '"></span>' + esc(c.name) + '</label>' +
      '<div class="bar"><div class="bar-fill' + (isOver ? ' over' : '') + '" style="width:' + pct + '%"></div></div>' +
      '<span class="budget-figures">' + money(spentAmt) + ' of ' + money(planned) + (isOver ? ' · over ' + money(spentAmt - planned) : '') + '</span>' +
      '<span class="budget-input">$<input id="budget-' + c.id + '" data-budget="' + c.id + '" type="number" min="0" step="5" inputmode="decimal" value="' + planned + '" aria-label="Monthly budget for ' + esc(c.name) + '"></span></div>';
  }).join('');
}

// --- Goals -------------------------------------------------------------------

function renderGoals() {
  const list = document.getElementById('goals-list');
  list.innerHTML = state.goals.length
    ? state.goals.map((g) => goalCard(g)).join('')
    : '<p class="muted">No savings goals yet. Add one below — a named goal with a target is easier to stick to than “save more”.</p>';
}

function goalCard(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  const months = monthsToGoal(g);
  const remaining = Math.max(0, g.target - g.saved);
  return '<article class="card goal-card"><div class="goal-head"><h3>' + esc(g.name) + '</h3>' +
    '<button class="link-btn" data-delete-goal="' + g.id + '" type="button">Delete</button></div>' +
    '<div class="stat-value">' + money(g.saved) + ' <span class="muted">of ' + money(g.target) + '</span></div>' +
    '<div class="bar big"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
    '<p class="muted">' + pct + '% saved · ' + money(remaining) + ' to go · ' +
    (months === 0 ? 'Goal reached.' : months === null ? 'Add a monthly amount to see when it lands.' : 'About ' + months + ' month' + (months === 1 ? '' : 's') + ' to go at ' + money(g.monthly) + ' a month.') + '</p>' +
    '<form class="contribute" data-contribute="' + g.id + '"><label>Add to this goal $<input type="number" min="1" step="1" inputmode="decimal" required placeholder="50" aria-label="Amount to add to ' + esc(g.name) + '"></label>' +
    '<button class="btn small" type="submit">Add</button></form></article>';
}

// --- Guide -------------------------------------------------------------------

function renderGuide() {
  const incomeInput = document.getElementById('split-income');
  const income = Math.max(0, Number(incomeInput.value) || 0);
  const parts = SPLIT_RULE.map((r) => ({ label: r.name, amount: round2(income * r.share), color: r.color }));
  drawSplitBar(document.getElementById('split-bar'), parts);
  document.getElementById('split-results').innerHTML = SPLIT_RULE.map((r, i) =>
    '<div class="split-row"><span class="swatch" style="background:' + r.color + '"></span>' +
    '<div><strong>' + r.name + ' — ' + money(parts[i].amount) + ' (' + Math.round(r.share * 100) + '%)</strong>' +
    '<div class="muted small">' + r.hint + '</div></div></div>').join('');
  const essentials = monthlyEssentials();
  document.getElementById('emergency-note').textContent =
    'On this household’s current spending, ' + EMERGENCY_FUND_MONTHS.low + '–' + EMERGENCY_FUND_MONTHS.high +
    ' months of essentials is about ' + money(essentials * EMERGENCY_FUND_MONTHS.low) + ' to ' +
    money(essentials * EMERGENCY_FUND_MONTHS.high) + '.';
}

// Essentials = housing, groceries, utilities, transport, health: the costs
// that do not stop when income does. Used only for the emergency-fund guide.
function monthlyEssentials() {
  const essentialIds = ['housing', 'groceries', 'utilities', 'transport', 'health'];
  let sum = 0;
  for (const id of essentialIds) sum += Number(state.budgets[id]) || 0;
  if (sum <= 0) {
    const totals = monthTotals(currentMonthKey);
    sum = totals.spending;
  }
  return sum;
}
