// Hearth Ledger: the data the site ships with.
// Categories, the three labelled example households, and the guidance
// constants the guide page explains. Every figure here is example data a
// household can replace with its own; nothing here is fetched anywhere.

const EXPENSE_CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2e5d43' },
  { id: 'groceries', name: 'Groceries', color: '#7a9e43' },
  { id: 'utilities', name: 'Utilities', color: '#4a7d8c' },
  { id: 'transport', name: 'Transport', color: '#8a6d3b' },
  { id: 'dining', name: 'Dining out', color: '#c96f2e' },
  { id: 'entertainment', name: 'Entertainment', color: '#7d5ba6' },
  { id: 'health', name: 'Health', color: '#b3402e' },
  { id: 'childcare', name: 'Childcare', color: '#3e7a5e' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#5b7fa6' },
  { id: 'clothing', name: 'Clothing', color: '#a65b7a' },
  { id: 'personal', name: 'Personal', color: '#6b7a8c' },
  { id: 'other', name: 'Other', color: '#9a9a8c' },
];

const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', color: '#2e5d43' },
  { id: 'freelance', name: 'Freelance', color: '#7a9e43' },
  { id: 'benefits', name: 'Pension & benefits', color: '#4a7d8c' },
  { id: 'other-income', name: 'Other income', color: '#8a6d3b' },
];

// Example households. Each transaction carries a day-of-month; the site
// places it in the month currently shown, so the examples always read as
// "this month" whenever they are loaded. Budgets are monthly.
const EXAMPLE_HOUSEHOLDS = {
  rivera: {
    id: 'rivera',
    label: 'The Rivera family',
    blurb: 'Two incomes, one child, renting. Take-home pay $6,400 a month.',
    budgets: {
      housing: 1850, groceries: 720, utilities: 260, transport: 200,
      dining: 160, entertainment: 150, health: 180, childcare: 650,
      subscriptions: 85, clothing: 120, personal: 140, other: 100,
    },
    goals: [
      { name: 'Emergency fund', target: 10000, saved: 6200, monthly: 400 },
      { name: 'Family vacation', target: 2400, saved: 950, monthly: 200 },
    ],
    transactions: [
      { day: 1, type: 'income', category: 'salary', desc: 'Ana — salary', amount: 2800 },
      { day: 1, type: 'income', category: 'salary', desc: 'Marcus — salary', amount: 2800 },
      { day: 1, type: 'expense', category: 'housing', desc: 'Rent', amount: 1850 },
      { day: 2, type: 'expense', category: 'groceries', desc: 'Weekly shop — market', amount: 96.40 },
      { day: 3, type: 'expense', category: 'utilities', desc: 'Electric bill', amount: 132.10 },
      { day: 4, type: 'expense', category: 'transport', desc: 'Gas', amount: 48.00 },
      { day: 5, type: 'expense', category: 'dining', desc: 'Pizza night', amount: 34.50 },
      { day: 6, type: 'expense', category: 'childcare', desc: 'After-school care', amount: 650 },
      { day: 7, type: 'expense', category: 'groceries', desc: 'Weekly shop — supermarket', amount: 88.25 },
      { day: 8, type: 'expense', category: 'subscriptions', desc: 'Streaming service', amount: 15.99 },
      { day: 9, type: 'expense', category: 'transport', desc: 'Gas', amount: 62.00 },
      { day: 10, type: 'expense', category: 'health', desc: 'Pharmacy', amount: 45.00 },
      { day: 11, type: 'expense', category: 'dining', desc: 'Dinner with friends', amount: 52.75 },
      { day: 12, type: 'expense', category: 'entertainment', desc: 'Movie tickets', amount: 28.00 },
      { day: 13, type: 'expense', category: 'groceries', desc: 'Weekly shop — market', amount: 104.60 },
      { day: 14, type: 'expense', category: 'utilities', desc: 'Internet', amount: 78.40 },
      { day: 15, type: 'income', category: 'freelance', desc: 'Marcus — weekend design work', amount: 800 },
      { day: 15, type: 'expense', category: 'personal', desc: 'Haircut', amount: 36.00 },
      { day: 16, type: 'expense', category: 'dining', desc: 'Takeout — Thai', amount: 41.20 },
      { day: 17, type: 'expense', category: 'groceries', desc: 'Weekly shop — supermarket', amount: 91.15 },
      { day: 18, type: 'expense', category: 'clothing', desc: 'Winter jacket for Leo', amount: 64.99 },
      { day: 19, type: 'expense', category: 'transport', desc: 'Gas', amount: 55.00 },
      { day: 20, type: 'expense', category: 'health', desc: 'Dentist copay', amount: 120.00 },
      { day: 21, type: 'expense', category: 'entertainment', desc: 'Board game', amount: 22.50 },
      { day: 22, type: 'expense', category: 'groceries', desc: 'Weekly shop — market', amount: 79.80 },
      { day: 23, type: 'expense', category: 'subscriptions', desc: 'Music streaming', amount: 12.99 },
      { day: 24, type: 'expense', category: 'dining', desc: 'Takeout — burgers', amount: 48.60 },
      { day: 25, type: 'expense', category: 'personal', desc: 'Toiletries', amount: 24.00 },
      { day: 26, type: 'expense', category: 'groceries', desc: 'Weekly shop — supermarket', amount: 112.30 },
      { day: 27, type: 'expense', category: 'transport', desc: 'Transit pass', amount: 40.00 },
      { day: 28, type: 'expense', category: 'other', desc: 'Birthday gift', amount: 35.00 },
    ],
  },
  maya: {
    id: 'maya',
    label: 'Maya, solo renter',
    blurb: 'One income, renting a studio. Take-home pay $3,850 a month.',
    budgets: {
      housing: 1350, groceries: 320, utilities: 180, transport: 150,
      dining: 140, entertainment: 90, health: 110, childcare: 0,
      subscriptions: 45, clothing: 60, personal: 80, other: 60,
    },
    goals: [
      { name: 'New laptop', target: 1400, saved: 620, monthly: 130 },
      { name: 'Travel fund', target: 1800, saved: 300, monthly: 100 },
    ],
    transactions: [
      { day: 1, type: 'income', category: 'salary', desc: 'Salary', amount: 3600 },
      { day: 1, type: 'expense', category: 'housing', desc: 'Rent', amount: 1350 },
      { day: 2, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 74.20 },
      { day: 3, type: 'expense', category: 'utilities', desc: 'Electric + internet', amount: 118.50 },
      { day: 5, type: 'expense', category: 'transport', desc: 'Transit pass', amount: 96.00 },
      { day: 7, type: 'expense', category: 'dining', desc: 'Brunch with friends', amount: 28.40 },
      { day: 9, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 68.90 },
      { day: 11, type: 'expense', category: 'subscriptions', desc: 'Streaming + music', amount: 26.98 },
      { day: 13, type: 'expense', category: 'health', desc: 'Gym membership', amount: 42.00 },
      { day: 15, type: 'income', category: 'freelance', desc: 'Side project', amount: 250 },
      { day: 16, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 81.30 },
      { day: 18, type: 'expense', category: 'entertainment', desc: 'Concert ticket', amount: 45.00 },
      { day: 20, type: 'expense', category: 'dining', desc: 'Takeout', amount: 22.75 },
      { day: 23, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 59.60 },
      { day: 25, type: 'expense', category: 'personal', desc: 'Haircut', amount: 32.00 },
      { day: 27, type: 'expense', category: 'clothing', desc: 'Work shoes', amount: 58.00 },
    ],
  },
  okafor: {
    id: 'okafor',
    label: 'The Okafors, retired',
    blurb: 'Fixed income in retirement. Pension and benefits $4,100 a month.',
    budgets: {
      housing: 420, groceries: 480, utilities: 230, transport: 180,
      dining: 120, entertainment: 100, health: 520, childcare: 0,
      subscriptions: 40, clothing: 50, personal: 90, other: 80,
    },
    goals: [
      { name: 'Grandkids’ college', target: 5000, saved: 2100, monthly: 150 },
      { name: 'Home repairs', target: 3000, saved: 1450, monthly: 120 },
    ],
    transactions: [
      { day: 1, type: 'income', category: 'benefits', desc: 'Pension', amount: 2400 },
      { day: 1, type: 'income', category: 'benefits', desc: 'Social Security', amount: 1700 },
      { day: 2, type: 'expense', category: 'housing', desc: 'Property tax share', amount: 310.00 },
      { day: 3, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 112.40 },
      { day: 5, type: 'expense', category: 'health', desc: 'Prescriptions', amount: 86.20 },
      { day: 7, type: 'expense', category: 'utilities', desc: 'Electric + water', amount: 164.30 },
      { day: 9, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 98.75 },
      { day: 11, type: 'expense', category: 'transport', desc: 'Gas', amount: 44.00 },
      { day: 13, type: 'expense', category: 'dining', desc: 'Lunch out', amount: 36.50 },
      { day: 15, type: 'expense', category: 'health', desc: 'Dental checkup', amount: 95.00 },
      { day: 17, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 121.60 },
      { day: 19, type: 'expense', category: 'entertainment', desc: 'Community theatre', amount: 30.00 },
      { day: 21, type: 'expense', category: 'subscriptions', desc: 'Newspaper + streaming', amount: 24.99 },
      { day: 23, type: 'expense', category: 'groceries', desc: 'Weekly shop', amount: 89.30 },
      { day: 25, type: 'expense', category: 'personal', desc: 'Haircut', amount: 28.00 },
      { day: 27, type: 'expense', category: 'transport', desc: 'Gas', amount: 38.50 },
    ],
  },
};

// The 50/30/20 rule: 50% of after-tax income to needs, 30% to wants,
// 20% to savings and debt repayment. From Elizabeth Warren and Amelia
// Warren Tyagi, "All Your Worth: The Ultimate Lifetime Money Plan" (2005).
const SPLIT_RULE = [
  { id: 'needs', name: 'Needs', share: 0.50, color: '#2e5d43', hint: 'Housing, groceries, utilities, transport, insurance, minimum debt payments' },
  { id: 'wants', name: 'Wants', share: 0.30, color: '#c96f2e', hint: 'Dining out, entertainment, subscriptions, holidays, new clothes beyond replacement' },
  { id: 'savings', name: 'Savings & extra debt payoff', share: 0.20, color: '#4a7d8c', hint: 'Emergency fund, retirement, extra loan payments, savings goals' },
];

// Emergency-fund guidance shown on the guide page.
const EMERGENCY_FUND_MONTHS = { low: 3, high: 6 };
