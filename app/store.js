// Hearth Ledger: state. One plain object kept in memory and saved to the
// browser's local storage, so a household's numbers stay on its own device
// and nothing ever leaves it. All money is stored as a number of dollars.

const STORAGE_KEY = 'hearth-ledger-v1';

let state = null;

function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

function blankState() {
  return { householdId: '', householdLabel: '', transactions: [], budgets: {}, goals: [] };
}

// Turn an example household's day-of-month transactions into dated ones
// for the month currently shown, so the examples always read as this month.
function seedExample(householdId, year, month) {
  const ex = EXAMPLE_HOUSEHOLDS[householdId];
  if (!ex) return;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const next = blankState();
  next.householdId = ex.id;
  next.householdLabel = ex.label;
  next.budgets = Object.assign({}, ex.budgets);
  next.goals = ex.goals.map((g) => ({
    id: uid('g'), name: g.name, target: g.target, saved: g.saved, monthly: g.monthly,
  }));
  next.transactions = ex.transactions.map((t) => ({
    id: uid('t'),
    date: isoDate(year, month, Math.min(t.day, daysInMonth)),
    type: t.type,
    category: t.category,
    desc: t.desc,
    amount: t.amount,
  }));
  state = next;
  saveState();
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) {
        state = parsed;
        return state;
      }
    }
  } catch (err) {
    // A damaged save is treated as no save: start clean rather than break.
  }
  state = blankState();
  return state;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Storage full or blocked: the numbers still work for this visit.
  }
}

function clearAll() {
  state = blankState();
  saveState();
}

// --- Dates -----------------------------------------------------------------

function isoDate(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return year + '-' + m + '-' + d;
}

function monthKeyOf(dateStr) {
  return dateStr.slice(0, 7); // "2026-11"
}

function monthLabel(key) {
  const parts = key.split('-');
  const names = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return names[Number(parts[1]) - 1] + ' ' + parts[0];
}

function shiftMonth(key, delta) {
  const parts = key.split('-');
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1 + delta, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

// --- Derived sums ------------------------------------------------------------

function transactionsForMonth(key) {
  return state.transactions
    .filter((t) => monthKeyOf(t.date) === key)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function monthTotals(key) {
  let income = 0;
  let spending = 0;
  for (const t of state.transactions) {
    if (monthKeyOf(t.date) !== key) continue;
    if (t.type === 'income') income += t.amount;
    else spending += t.amount;
  }
  return { income: round2(income), spending: round2(spending), left: round2(income - spending) };
}

function categoryTotals(key) {
  const totals = {};
  for (const t of state.transactions) {
    if (t.type !== 'expense' || monthKeyOf(t.date) !== key) continue;
    totals[t.category] = round2((totals[t.category] || 0) + t.amount);
  }
  return totals;
}

function totalBudget() {
  let sum = 0;
  for (const id of Object.keys(state.budgets)) sum += Number(state.budgets[id]) || 0;
  return round2(sum);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

// --- Edits -------------------------------------------------------------------

function addTransaction(tx) {
  const entry = {
    id: uid('t'),
    date: tx.date,
    type: tx.type,
    category: tx.category,
    desc: tx.desc.trim(),
    amount: round2(Number(tx.amount) || 0),
  };
  if (!entry.desc || entry.amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) return null;
  state.transactions.push(entry);
  saveState();
  return entry;
}

function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

function setBudget(categoryId, amount) {
  const value = Math.max(0, round2(Number(amount) || 0));
  state.budgets[categoryId] = value;
  saveState();
}

function addGoal(goal) {
  const entry = {
    id: uid('g'),
    name: goal.name.trim(),
    target: round2(Number(goal.target) || 0),
    saved: round2(Number(goal.saved) || 0),
    monthly: round2(Number(goal.monthly) || 0),
  };
  if (!entry.name || entry.target <= 0) return null;
  if (entry.saved > entry.target) entry.saved = entry.target;
  state.goals.push(entry);
  saveState();
  return entry;
}

function addContribution(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  const value = round2(Number(amount) || 0);
  if (value <= 0) return null;
  goal.saved = round2(Math.min(goal.target, goal.saved + value));
  saveState();
  return goal;
}

function deleteGoal(goalId) {
  state.goals = state.goals.filter((g) => g.id !== goalId);
  saveState();
}

// Months until a goal is reached at its planned monthly contribution,
// counting from the amount already saved. null means never, at this pace.
function monthsToGoal(goal) {
  if (goal.saved >= goal.target) return 0;
  if (!goal.monthly || goal.monthly <= 0) return null;
  return Math.ceil((goal.target - goal.saved) / goal.monthly);
}
