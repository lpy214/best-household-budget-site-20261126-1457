/* Penny Jar views: one render function per hash route. Each returns HTML for
   #view; main.js wires the buttons and forms after the HTML lands. */
'use strict';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function monthPager(state) {
  const months = state.history.map(function (h) { return h.month; });
  if (months.indexOf(state.month) === -1) months.push(state.month);
  months.sort();
  const i = months.indexOf(state.month);
  const prev = i > 0 ? months[i - 1] : null;
  const next = i < months.length - 1 ? months[i + 1] : null;
  return '<div class="monthpager">'
    + (prev ? '<button class="pager-btn" data-month="' + prev + '" aria-label="Previous month">&larr; ' + monthLabel(prev) + '</button>' : '<span></span>')
    + '<h2>' + monthLabel(state.month) + '</h2>'
    + (next ? '<button class="pager-btn" data-month="' + next + '">' + monthLabel(next) + ' &rarr;</button>' : '<span></span>')
    + '</div>';
}

function viewDashboard(state) {
  const t = monthTotals(state, state.month);
  const byCat = spentByCategory(state, state.month);
  const parts = Object.keys(byCat).map(function (k) {
    const c = categoryOf(k);
    return { label: c.label, value: byCat[k], color: c.color };
  }).sort(function (a, b) { return b.value - a.value; });
  const donut = donutChart(parts, 220, money(state, t.spent));
  const recent = monthTransactions(state, state.month).slice().sort(function (a, b) {
    return b.date.localeCompare(a.date);
  }).slice(0, 6);
  const trend = state.history.map(function (h) { return h.month === state.month ? t.spent : h.spent; });
  const budgetLeft = budgetTotal(state) - t.spent;
  const rows = recent.map(function (tx) {
    const c = categoryOf(tx.category);
    return '<li><span class="dot" style="background:' + c.color + '"></span>'
      + '<span class="tx-note">' + esc(tx.note) + '</span>'
      + '<span class="tx-date">' + tx.date.slice(5) + '</span>'
      + '<span class="tx-amt ' + tx.kind + '">' + (tx.kind === 'income' ? '+' : '&minus;') + money(state, tx.amount) + '</span></li>';
  }).join('');
  const legend = parts.slice(0, 5).map(function (p) {
    return '<li><span class="dot" style="background:' + p.color + '"></span>' + esc(p.label)
      + ' <b>' + money(state, p.value) + '</b></li>';
  }).join('');
  return '<section class="pagehead">' + monthPager(state)
    + '<p class="lede">Payday is the ' + state.payday + 'st of the month. Here is where '
    + esc(state.household) + ' stands — income in, bills out, and what is left to play with.</p></section>'
    + '<section class="cards">'
    + '<article class="card stat"><span class="stat-label">Money in</span><strong>' + money(state, t.income) + '</strong><span class="stat-sub">Salaries + overtime</span></article>'
    + '<article class="card stat"><span class="stat-label">Money out</span><strong>' + money(state, t.spent) + '</strong><span class="stat-sub">Of ' + money(state, budgetTotal(state)) + ' budgeted</span></article>'
    + '<article class="card stat good"><span class="stat-label">Left over</span><strong>' + money(state, t.balance) + '</strong><span class="stat-sub">' + (budgetLeft >= 0 ? money(state, budgetLeft) + ' still inside the budget' : 'Over budget by ' + money(state, -budgetLeft)) + '</span></article>'
    + '</section>'
    + '<section class="grid2">'
    + '<article class="card"><h3>Where November went</h3><div class="donut-wrap">'
    + donut
    + '<ul class="legend">' + legend + '</ul></div>'
    + '<p><a class="btn" href="#/reports">See the full reports &rarr;</a></p></article>'
    + '<article class="card"><h3>Latest moves</h3><ul class="txlist">' + rows + '</ul>'
    + '<p><a class="btn" href="#/transactions">All transactions &rarr;</a></p></article>'
    + '</section>'
    + '<section class="grid2">'
    + '<article class="card"><h3>Spending trend</h3><p class="muted">Six months of spending, ' + monthLabel(state.history[0].month) + ' to ' + monthLabel(state.month) + '.</p>'
    + sparkline(trend, 520, 90)
    + '<p class="muted">Lowest: ' + money(state, Math.min.apply(null, trend)) + ' &middot; Highest: ' + money(state, Math.max.apply(null, trend)) + '</p></article>'
    + '<article class="card"><h3>Budget check</h3><p class="muted">Three categories closest to their limit this month.</p>'
    + budgetWatch(state, 3)
    + '<p><a class="btn" href="#/budgets">Adjust budgets &rarr;</a></p></article>'
    + '</section>';
}

function budgetWatch(state, limit) {
  const byCat = spentByCategory(state, state.month);
  const rows = Object.keys(state.budgets).map(function (k) {
    const spent = byCat[k] || 0;
    return { cat: categoryOf(k), spent: spent, limit: state.budgets[k], pct: (spent / state.budgets[k]) * 100 };
  }).sort(function (a, b) { return b.pct - a.pct; }).slice(0, limit || 99);
  return '<ul class="watchlist">' + rows.map(function (r) {
    const over = r.pct > 100;
    return '<li><div class="watch-head"><span><span class="dot" style="background:' + r.cat.color + '"></span>' + esc(r.cat.label) + '</span>'
      + '<span>' + money(state, r.spent) + ' of ' + money(state, r.limit) + (over ? ' — over!' : '') + '</span></div>'
      + progressBar(r.pct, over ? '#c65f4e' : r.cat.color) + '</li>';
  }).join('') + '</ul>';
}

function viewTransactions(state, query) {
  const txs = monthTransactions(state, state.month).slice().sort(function (a, b) {
    return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
  });
  const editing = query.edit ? state.transactions.find(function (t) { return t.id === query.edit; }) : null;
  const rows = txs.map(function (tx) {
    const c = categoryOf(tx.category);
    return '<tr><td>' + tx.date + '</td><td><span class="dot" style="background:' + c.color + '"></span> ' + esc(c.label) + '</td>'
      + '<td>' + esc(tx.note) + '</td>'
      + '<td class="num ' + tx.kind + '">' + (tx.kind === 'income' ? '+' : '&minus;') + money(state, tx.amount) + '</td>'
      + '<td class="rowbtns"><button class="mini" data-edit="' + tx.id + '">Edit</button> '
      + '<button class="mini danger" data-del="' + tx.id + '">Delete</button></td></tr>';
  }).join('');
  const catOpts = CATEGORIES.map(function (c) {
    return '<option value="' + c.id + '"' + (editing && editing.category === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>';
  }).join('');
  const formTitle = editing ? 'Edit this move' : 'Add a money move';
  return '<section class="pagehead">' + monthPager(state)
    + '<h2>Transactions — ' + monthLabel(state.month) + '</h2>'
    + '<p class="lede">Every pound in and out, newest first. Add a shop, a bill or a payday; edit a mistake; delete a duplicate. It all saves in this browser.</p></section>'
    + '<section class="card formcard"><h3>' + formTitle + '</h3>'
    + '<form id="tx-form">'
    + '<input type="hidden" name="id" value="' + (editing ? editing.id : '') + '">'
    + '<label>Date <input type="date" name="date" required value="' + (editing ? editing.date : state.month + '-26') + '"></label>'
    + '<label>Type <select name="kind"><option value="expense"' + (!editing || editing.kind === 'expense' ? ' selected' : '') + '>Money out</option>'
    + '<option value="income"' + (editing && editing.kind === 'income' ? ' selected' : '') + '>Money in</option></select></label>'
    + '<label>Category <select name="category">' + catOpts + '</select></label>'
    + '<label>What was it? <input type="text" name="note" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart" value="' + (editing ? esc(editing.note) : '') + '"></label>'
    + '<label>Amount <input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00" value="' + (editing ? editing.amount : '') + '"></label>'
    + '<button class="btn primary" type="submit">' + (editing ? 'Save changes' : 'Add it') + '</button>'
    + (editing ? ' <a class="btn" href="#/transactions">Cancel</a>' : '')
    + '</form></section>'
    + '<section class="card"><h3>' + txs.length + ' moves in ' + monthLabel(state.month) + '</h3>'
    + (txs.length === 0
      ? '<p class="muted">Nothing recorded in ' + monthLabel(state.month) + ' yet — add the first move above, or step back to a month with spending.</p>'
      : '<div class="tablewrap"><table><thead><tr><th>Date</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>'
      + '<tbody>' + rows + '</tbody></table></div>') + '</section>';
}

function viewBudgets(state) {
  const byCat = spentByCategory(state, state.month);
  const total = budgetTotal(state);
  const spent = monthTotals(state, state.month).spent;
  const rows = Object.keys(state.budgets).map(function (k) {
    const c = categoryOf(k);
    const s = byCat[k] || 0;
    const pct = (s / state.budgets[k]) * 100;
    const over = pct > 100;
    return '<article class="card budget-card"><div class="budget-head"><h3><span class="dot" style="background:' + c.color + '"></span>' + esc(c.label) + '</h3>'
      + '<span class="budget-nums">' + money(state, s) + ' / ' + money(state, state.budgets[k]) + '</span></div>'
      + progressBar(pct, over ? '#c65f4e' : c.color)
      + '<p class="muted">' + (over ? 'Over by ' + money(state, s - state.budgets[k]) + ' — trim something or raise the limit.'
        : Math.round(pct) + '% used, ' + money(state, state.budgets[k] - s) + ' left.') + '</p>'
      + '<form class="budget-form" data-cat="' + k + '"><label>Monthly limit '
      + '<input type="number" name="limit" min="0" step="1" value="' + state.budgets[k] + '" aria-label="' + esc(c.label) + ' monthly limit"></label>'
      + '<button class="mini" type="submit">Set limit</button></form></article>';
  }).join('');
  return '<section class="pagehead">' + monthPager(state)
    + '<h2>Budgets — ' + monthLabel(state.month) + '</h2>'
    + '<p class="lede">A limit for every part of family life. Set a number, watch the bar fill, and catch the overspend before the month ends.</p></section>'
    + '<section class="cards"><article class="card stat"><span class="stat-label">Budgeted in total</span><strong>' + money(state, total) + '</strong></article>'
    + '<article class="card stat"><span class="stat-label">Spent so far</span><strong>' + money(state, spent) + '</strong></article>'
    + '<article class="card stat"><span class="stat-label">Still to spend</span><strong>' + money(state, total - spent) + '</strong></article></section>'
    + '<section class="budget-grid">' + rows + '</section>';
}

function viewReports(state) {
  const t = monthTotals(state, state.month);
  const byCat = spentByCategory(state, state.month);
  const parts = Object.keys(byCat).map(function (k) {
    const c = categoryOf(k);
    return { label: c.label, value: byCat[k], color: c.color };
  }).sort(function (a, b) { return b.value - a.value; });
  const donut = donutChart(parts, 240, money(state, t.spent));
  const bars = state.history.map(function (h) {
    const spent = h.month === state.month ? t.spent : h.spent;
    return { label: h.month.slice(5), a: h.income, b: spent };
  });
  const topRows = parts.map(function (p, i) {
    const share = t.spent ? Math.round((p.value / t.spent) * 100) : 0;
    return '<tr><td>' + (i + 1) + '</td><td><span class="dot" style="background:' + p.color + '"></span> ' + esc(p.label) + '</td>'
      + '<td class="num">' + money(state, p.value) + '</td><td class="num">' + share + '%</td></tr>';
  }).join('');
  const avgSpent = Math.round(state.history.reduce(function (s, h) {
    return s + (h.month === state.month ? t.spent : h.spent);
  }, 0) / state.history.length);
  const best = state.history.reduce(function (best, h) {
    const spent = h.month === state.month ? t.spent : h.spent;
    return spent < best.spent ? { month: h.month, spent: spent } : best;
  }, { month: '', spent: Infinity });
  return '<section class="pagehead">' + monthPager(state)
    + '<h2>Reports — ' + monthLabel(state.month) + '</h2>'
    + '<p class="lede">Six months at a glance. Green bars are money in, amber bars are money out — the gap between them is the month working.</p></section>'
    + '<section class="cards"><article class="card stat"><span class="stat-label">Average monthly spend</span><strong>' + money(state, avgSpent) + '</strong><span class="stat-sub">Across the last 6 months</span></article>'
    + '<article class="card stat"><span class="stat-label">Cheapest month</span><strong>' + monthLabel(best.month) + '</strong><span class="stat-sub">' + money(state, best.spent) + ' spent</span></article>'
    + '<article class="card stat"><span class="stat-label">Saved this month</span><strong>' + money(state, t.balance) + '</strong><span class="stat-sub">Income minus spending</span></article></section>'
    + '<section class="grid2"><article class="card"><h3>Income vs spending</h3>'
    + '<p class="legend-inline"><span class="swatch" style="background:#1d5c43"></span> Income &nbsp; <span class="swatch" style="background:#e8a33d"></span> Spending</p>'
    + barChart(bars, 230) + '</article>'
    + '<article class="card"><h3>Spending by category</h3><div class="donut-wrap">' + donut
    + '<ul class="legend">' + parts.map(function (p) {
      return '<li><span class="dot" style="background:' + p.color + '"></span>' + esc(p.label) + ' <b>' + money(state, p.value) + '</b></li>';
    }).join('') + '</ul></div></article></section>'
    + '<section class="card"><h3>Biggest costs, ' + monthLabel(state.month) + '</h3>'
    + '<div class="tablewrap"><table><thead><tr><th>#</th><th>Category</th><th class="num">Spent</th><th class="num">Share</th></tr></thead><tbody>' + topRows + '</tbody></table></div>'
    + '<p class="muted">Housing is the big fixed cost, as usual. Groceries are the lever the family can actually pull — a ' + money(state, 60) + ' smaller weekly shop saves ' + money(state, 240) + ' a month.</p></section>';
}

function viewGoals(state) {
  const totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
  const totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
  const cards = state.goals.map(function (g) {
    const pct = (g.saved / g.target) * 100;
    return '<article class="card goal-card"><h3>' + esc(g.name) + '</h3>'
      + '<p class="muted">' + esc(g.note) + '</p>'
      + '<p class="goal-nums"><strong>' + money(state, g.saved) + '</strong> of ' + money(state, g.target)
      + ' &middot; ' + Math.round(pct) + '% &middot; ' + money(state, g.target - g.saved) + ' to go</p>'
      + progressBar(pct, '#e8a33d')
      + '<form class="goal-form" data-goal="' + g.id + '"><label>Add savings '
      + '<input type="number" name="amount" min="1" step="1" placeholder="50" aria-label="Amount to add to ' + esc(g.name) + '"></label>'
      + '<button class="mini" type="submit">Add to jar</button></form></article>';
  }).join('');
  return '<section class="pagehead"><h2>Savings goals</h2>'
    + '<p class="lede">Money with a job to do. Every spare pound at month end goes into a jar — add to one here and watch it fill.</p></section>'
    + '<section class="cards"><article class="card stat"><span class="stat-label">Saved across all jars</span><strong>' + money(state, totalSaved) + '</strong></article>'
    + '<article class="card stat"><span class="stat-label">All targets together</span><strong>' + money(state, totalTarget) + '</strong></article>'
    + '<article class="card stat"><span class="stat-label">Still to save</span><strong>' + money(state, totalTarget - totalSaved) + '</strong></article></section>'
    + '<section class="budget-grid">' + cards + '</section>'
    + '<section class="card formcard"><h3>Start a new jar</h3>'
    + '<form id="goal-form"><label>Goal name <input type="text" name="name" required maxlength="60" placeholder="e.g. Christmas presents"></label>'
    + '<label>Target amount <input type="number" name="target" required min="1" step="1" placeholder="500"></label>'
    + '<label>Already saved <input type="number" name="saved" min="0" step="1" value="0"></label>'
    + '<button class="btn primary" type="submit">Create goal</button></form></section>';
}

function viewSettings(state) {
  return '<section class="pagehead"><h2>Settings</h2>'
    + '<p class="lede">Make Penny Jar yours. Changes save straight away in this browser.</p></section>'
    + '<section class="card formcard"><h3>Household</h3>'
    + '<form id="settings-form">'
    + '<label>Household name <input type="text" name="household" required maxlength="60" value="' + esc(state.household) + '"></label>'
    + '<label>Payday — day of the month <input type="number" name="payday" required min="1" max="28" value="' + state.payday + '"></label>'
    + '<label>Currency <select name="currency">'
    + Object.keys(CURRENCY_SIGNS).map(function (c) {
      return '<option value="' + c + '"' + (state.currency === c ? ' selected' : '') + '>' + c + ' (' + CURRENCY_SIGNS[c] + ')</option>';
    }).join('') + '</select></label>'
    + '<button class="btn primary" type="submit">Save settings</button></form></section>'
    + '<section class="card"><h3>Your data</h3>'
    + '<p>Everything on this site — transactions, budgets, goals — is stored only in this browser, under the key <code>' + STORE_KEY + '</code>. Nothing leaves the device and the site makes no network requests.</p>'
    + '<p><button class="btn" id="export-btn" type="button">Download my data (JSON)</button> '
    + '<button class="btn danger" id="reset-btn" type="button">Reset to the Alder demo figures</button></p>'
    + '<p class="muted">Reset wipes your edits and restores the November 2026 demo figures.</p></section>';
}
