/* Penny Jar main: hash router, form handling and the toast. Loads after
   data.js, charts.js and views.js; keeps one state object in memory and
   saves it to localStorage on every change. */
'use strict';

let state = loadState();

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  window.clearTimeout(toast._t);
  toast._t = window.setTimeout(function () { el.classList.remove('show'); }, 2600);
}

function parseHash() {
  const raw = window.location.hash || '#/';
  const parts = raw.slice(2).split('?');
  const route = parts[0] || '';
  const query = {};
  if (parts[1]) {
    parts[1].split('&').forEach(function (kv) {
      const pair = kv.split('=');
      if (pair[0]) query[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1] || '');
    });
  }
  return { route: route, query: query };
}

function render() {
  const parsed = parseHash();
  const view = document.getElementById('view');
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    const name = a.getAttribute('data-nav');
    const active = (parsed.route === '' && name === 'dashboard') || parsed.route === name;
    a.classList.toggle('active', active);
  });
  document.getElementById('brand-house').textContent = state.household;
  if (parsed.route === 'transactions') view.innerHTML = viewTransactions(state, parsed.query);
  else if (parsed.route === 'budgets') view.innerHTML = viewBudgets(state);
  else if (parsed.route === 'reports') view.innerHTML = viewReports(state);
  else if (parsed.route === 'goals') view.innerHTML = viewGoals(state);
  else if (parsed.route === 'settings') view.innerHTML = viewSettings(state);
  else view.innerHTML = viewDashboard(state);
  window.scrollTo(0, 0);
  wire(view, parsed);
}

function wire(view, parsed) {
  view.querySelectorAll('[data-month]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.month = btn.getAttribute('data-month');
      saveState(state);
      render();
    });
  });

  const txForm = view.querySelector('#tx-form');
  if (txForm) {
    if (parsed.query.action === 'new') txForm.querySelector('[name="note"]').focus();
    txForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const fd = new FormData(txForm);
      const amount = Number(fd.get('amount'));
      const date = String(fd.get('date'));
      const note = String(fd.get('note')).trim();
      if (!amount || amount <= 0 || !date || !note) { toast('Fill in a date, a note and an amount over zero.'); return; }
      const id = String(fd.get('id'));
      if (id) {
        const tx = state.transactions.find(function (t) { return t.id === id; });
        if (tx) {
          tx.date = date; tx.kind = String(fd.get('kind')); tx.category = String(fd.get('category'));
          tx.note = note; tx.amount = amount;
          toast('Transaction updated.');
        }
      } else {
        state.transactions.push({
          id: nextId(state), date: date, kind: String(fd.get('kind')),
          category: String(fd.get('category')), note: note, amount: amount,
        });
        toast('Added ' + money(state, amount) + ' to ' + monthLabel(date.slice(0, 7)) + '.');
      }
      state.month = date.slice(0, 7);
      saveState(state);
      window.location.hash = '#/transactions';
      render();
    });
  }

  view.querySelectorAll('[data-edit]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.location.hash = '#/transactions?edit=' + btn.getAttribute('data-edit');
    });
  });
  view.querySelectorAll('[data-del]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const id = btn.getAttribute('data-del');
      const tx = state.transactions.find(function (t) { return t.id === id; });
      state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
      saveState(state);
      toast(tx ? 'Deleted "' + tx.note + '".' : 'Deleted.');
      render();
    });
  });

  view.querySelectorAll('.budget-form').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const limit = Number(new FormData(form).get('limit'));
      if (Number.isFinite(limit) && limit >= 0) {
        state.budgets[form.getAttribute('data-cat')] = limit;
        saveState(state);
        toast('Budget limit set to ' + money(state, limit) + '.');
        render();
      }
    });
  });

  view.querySelectorAll('.goal-form').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      const goal = state.goals.find(function (g) { return g.id === form.getAttribute('data-goal'); });
      if (goal && amount > 0) {
        goal.saved += amount;
        saveState(state);
        toast(money(state, amount) + ' added to ' + goal.name + '.');
        render();
      } else { toast('Enter an amount over zero.'); }
    });
  });

  const goalForm = view.querySelector('#goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const fd = new FormData(goalForm);
      const name = String(fd.get('name')).trim();
      const target = Number(fd.get('target'));
      const saved = Number(fd.get('saved')) || 0;
      if (!name || !target || target <= 0) { toast('Give the goal a name and a target over zero.'); return; }
      state.goals.push({ id: 'g' + Date.now(), name: name, target: target, saved: saved, note: 'Started ' + monthLabel(state.month) + '.' });
      saveState(state);
      toast('New jar started: ' + name + '.');
      render();
    });
  }

  const settingsForm = view.querySelector('#settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const fd = new FormData(settingsForm);
      const name = String(fd.get('household')).trim();
      const payday = Number(fd.get('payday'));
      if (!name || payday < 1 || payday > 28) { toast('Household name needed; payday is day 1–28.'); return; }
      state.household = name;
      state.payday = payday;
      state.currency = String(fd.get('currency'));
      saveState(state);
      toast('Settings saved.');
      render();
    });
  }

  const exportBtn = view.querySelector('#export-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', function () {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'penny-jar-data.json';
      a.click();
      window.setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      toast('Data downloaded as penny-jar-data.json.');
    });
  }
  const resetBtn = view.querySelector('#reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (window.confirm('Reset everything to the November 2026 demo figures? Your edits will be lost.')) {
        state = resetState();
        toast('Back to the demo figures.');
        window.location.hash = '#/';
        render();
      }
    });
  }
}

window.addEventListener('hashchange', render);
document.addEventListener('DOMContentLoaded', render);
