/* Penny Jar data: the Alder household's seed figures, the localStorage store,
   and the small money helpers every view uses. No network, no libraries. */
'use strict';

const STORE_KEY = 'pennyjar-alder-v1';

const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1d5c43' },
  { id: 'groceries', label: 'Groceries', color: '#4c9a6c' },
  { id: 'transport', label: 'Transport', color: '#e8a33d' },
  { id: 'utilities', label: 'Utilities', color: '#7a9cc6' },
  { id: 'dining', label: 'Dining out', color: '#c65f4e' },
  { id: 'kids', label: 'Kids & school', color: '#8a6fc0' },
  { id: 'health', label: 'Health', color: '#3d8f8a' },
  { id: 'fun', label: 'Fun & treats', color: '#d97aa8' },
  { id: 'subs', label: 'Subscriptions', color: '#8a8f98' },
  { id: 'income', label: 'Income', color: '#2e7d4f' },
  { id: 'other', label: 'Other', color: '#b09a6a' },
];

function categoryOf(id) {
  return CATEGORIES.find(function (c) { return c.id === id; }) || CATEGORIES[CATEGORIES.length - 1];
}

/* Seed month: November 2026. Real, specific figures a family would recognise. */
function seedState() {
  return {
    household: 'Alder household',
    payday: 1,
    currency: 'USD',
    month: '2026-11',
    budgets: {
      housing: 1900, groceries: 720, transport: 260, utilities: 310,
      dining: 220, kids: 340, health: 180, fun: 150, subs: 96, other: 120,
    },
    goals: [
      { id: 'g1', name: 'Emergency cushion', target: 8000, saved: 5240, note: 'Six months of rent, slowly rebuilt after the roof repair.' },
      { id: 'g2', name: 'Summer road trip', target: 2400, saved: 860, note: 'Two weeks driving the coast — petrol, motels, ice cream.' },
      { id: 'g3', name: 'New bike for June', target: 600, saved: 230, note: 'June outgrew hers in September; a second-hand one will do.' },
    ],
    history: [
      { month: '2026-06', income: 6850, spent: 4310 },
      { month: '2026-07', income: 6850, spent: 4680 },
      { month: '2026-08', income: 7120, spent: 5120 },
      { month: '2026-09', income: 6850, spent: 4490 },
      { month: '2026-10', income: 6850, spent: 4775 },
      { month: '2026-11', income: 6850, spent: 0 },
    ],
    transactions: [
      { id: 't01', date: '2026-11-01', kind: 'income', category: 'income', note: 'Maya — salary', amount: 4200 },
      { id: 't02', date: '2026-11-01', kind: 'income', category: 'income', note: 'Tom — salary', amount: 2650 },
      { id: 't03', date: '2026-11-01', kind: 'expense', category: 'housing', note: 'November rent', amount: 1850 },
      { id: 't04', date: '2026-11-02', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 164.2 },
      { id: 't05', date: '2026-11-03', kind: 'expense', category: 'transport', note: 'Bus passes x2', amount: 96 },
      { id: 't06', date: '2026-11-04', kind: 'expense', category: 'utilities', note: 'Electricity bill', amount: 142.5 },
      { id: 't07', date: '2026-11-05', kind: 'expense', category: 'kids', note: 'June — school lunch money', amount: 45 },
      { id: 't08', date: '2026-11-06', kind: 'expense', category: 'dining', note: 'Pizza Friday', amount: 38.75 },
      { id: 't09', date: '2026-11-07', kind: 'expense', category: 'groceries', note: 'Farmers market', amount: 52.3 },
      { id: 't10', date: '2026-11-08', kind: 'expense', category: 'fun', note: 'Cinema — two tickets', amount: 31 },
      { id: 't11', date: '2026-11-09', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 178.9 },
      { id: 't12', date: '2026-11-10', kind: 'expense', category: 'health', note: 'Pharmacy — Maya prescription', amount: 24.6 },
      { id: 't13', date: '2026-11-11', kind: 'expense', category: 'subs', note: 'Streaming + music', amount: 32.98 },
      { id: 't14', date: '2026-11-12', kind: 'expense', category: 'transport', note: 'Petrol', amount: 54.2 },
      { id: 't15', date: '2026-11-14', kind: 'expense', category: 'kids', note: 'Leo — football boots', amount: 68 },
      { id: 't16', date: '2026-11-15', kind: 'expense', category: 'utilities', note: 'Water + internet', amount: 118.4 },
      { id: 't17', date: '2026-11-16', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 149.6 },
      { id: 't18', date: '2026-11-17', kind: 'expense', category: 'dining', note: 'Takeaway noodles', amount: 27.4 },
      { id: 't19', date: '2026-11-18', kind: 'expense', category: 'health', note: 'Dentist check-up — Leo', amount: 85 },
      { id: 't20', date: '2026-11-19', kind: 'expense', category: 'fun', note: 'Board game night supplies', amount: 19.99 },
      { id: 't21', date: '2026-11-20', kind: 'expense', category: 'transport', note: 'Petrol', amount: 48.75 },
      { id: 't22', date: '2026-11-21', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 141.85 },
      { id: 't23', date: '2026-11-22', kind: 'expense', category: 'kids', note: 'June — art class fees', amount: 60 },
      { id: 't24', date: '2026-11-23', kind: 'expense', category: 'dining', note: 'Lunch with the neighbours', amount: 42.5 },
      { id: 't25', date: '2026-11-24', kind: 'expense', category: 'other', note: 'Birthday gift for Gran', amount: 35 },
      { id: 't26', date: '2026-11-25', kind: 'income', category: 'income', note: 'Tom — overtime weekend', amount: 180 },
    ],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (e) { /* corrupted storage: fall through to the seed */ }
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

function saveState(state) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
}

function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

function nextId(state) {
  let n = state.transactions.length + 1;
  let id = 't' + String(n).padStart(2, '0');
  while (state.transactions.some(function (t) { return t.id === id; })) { n += 1; id = 't' + String(n).padStart(2, '0'); }
  return id;
}

const CURRENCY_SIGNS = { USD: '$', EUR: '\u20ac', GBP: '\u00a3', CNY: '\u00a5', JPY: '\u00a5' };

function money(state, n) {
  const sign = CURRENCY_SIGNS[state.currency] || '$';
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? '-' : '') + sign + abs;
}

function monthLabel(key) {
  const parts = key.split('-');
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return names[Number(parts[1]) - 1] + ' ' + parts[0];
}

function monthTransactions(state, month) {
  return state.transactions.filter(function (t) { return t.date.slice(0, 7) === month; });
}

function monthTotals(state, month) {
  let income = 0, spent = 0;
  monthTransactions(state, month).forEach(function (t) {
    if (t.kind === 'income') income += t.amount; else spent += t.amount;
  });
  return { income: income, spent: spent, balance: income - spent };
}

function spentByCategory(state, month) {
  const out = {};
  monthTransactions(state, month).forEach(function (t) {
    if (t.kind !== 'expense') return;
    out[t.category] = (out[t.category] || 0) + t.amount;
  });
  return out;
}

function budgetTotal(state) {
  return Object.keys(state.budgets).reduce(function (s, k) { return s + state.budgets[k]; }, 0);
}
