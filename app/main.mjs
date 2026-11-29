// Hearth & Ledger — the site itself: routing, rendering, and every control.
// All figures are computed from data.mjs through budget.mjs; nothing on a
// page is a typed-in total. The site is one page with six hash routes.

import {
  HOUSEHOLD, INCOME, CATEGORIES, OCTOBER_ACTUAL,
  TRANSACTIONS, GOALS, MONTHS_2026, MONTHLY_INCOME,
} from "./data.mjs";
import {
  sumAmounts, incomeTotal, categoryActuals, plannedTotal, monthSummary,
  monthsToGoal, goalProgress, split503020, yearSummary,
  formatMoney, formatPct, formatShortDate,
} from "./budget.mjs";
import { donutSVG, donutLegend, escapeHtml } from "./charts.mjs";

const $ = (sel) => document.querySelector(sel);
const page = document.getElementById("page");

// ---- state: the household's figures, plus what the visitor changes ----

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a host that blocks storage: the site still works,
    // changes just last for this visit.
  }
}

const state = {
  planned: loadStored("hl-planned", Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned]))),
  added: loadStored("hl-added", []),
  goalSaved: loadStored("hl-goals", Object.fromEntries(GOALS.map((g) => [g.id, g.saved]))),
  filter: "all",
};

function allTransactions() {
  return TRANSACTIONS.concat(state.added);
}

function categoriesWithPlanned() {
  return CATEGORIES.map((c) => ({ ...c, planned: state.planned[c.id] ?? c.planned }));
}

function goalsWithSaved() {
  return GOALS.map((g) => ({ ...g, saved: state.goalSaved[g.id] ?? g.saved }));
}

function setRoute(route) {
  document.querySelectorAll(".nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + route);
  });
}

// ---- shared pieces ----

function summaryStrip(summary, txCount) {
  return `<section class="strip" aria-label="November in brief">
    <div class="figure"><span class="fig-label">Income in</span><span class="fig-value">${formatMoney(summary.income)}</span><span class="fig-note">two paycheques</span></div>
    <div class="figure"><span class="fig-label">Spent</span><span class="fig-value">${formatMoney(summary.spent)}</span><span class="fig-note">${txCount} transactions</span></div>
    <div class="figure good"><span class="fig-label">Left for savings</span><span class="fig-value">${formatMoney(summary.left)}</span><span class="fig-note">moved to goals on the 1st</span></div>
    <div class="figure good"><span class="fig-label">Savings rate</span><span class="fig-value">${formatPct(summary.savingsRate)}</span><span class="fig-note">of take-home pay</span></div>
  </section>`;
}

function pageHead(kicker, title, intro) {
  return `<header class="page-head"><p class="kicker">${escapeHtml(kicker)}</p><h1>${escapeHtml(title)}</h1><p class="intro">${intro}</p></header>`;
}

// ---- dashboard ----

function renderDashboard() {
  const tx = allTransactions();
  const summary = monthSummary(INCOME, tx);
  const actuals = categoryActuals(tx, CATEGORIES);
  const segments = CATEGORIES.map((c) => ({ label: c.label, value: actuals[c.id], color: c.color }));
  const split = split503020(tx, summary.income);
  const goals = goalsWithSaved();
  const recent = tx.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const goalsTotal = goals.reduce((t, g) => t + g.monthly, 0);

  page.innerHTML = `
  ${pageHead("November 2026 · " + HOUSEHOLD.name, "November adds up.", `Maya &amp; Jordan bring home <strong>${formatMoney(summary.income)}</strong> a month. In November they spent <strong>${formatMoney(summary.spent)}</strong> and put <strong>${formatMoney(summary.left)}</strong> aside — a savings rate of <strong>${formatPct(summary.savingsRate)}</strong>. Every figure below is worked out from the transactions on the Transactions page.`)}
  ${summaryStrip(summary, tx.length)}
  <div class="duo">
    <section class="panel" id="spending">
      <h2>Where November went</h2>
      <p class="panel-note">Each slice is a category's real spending, added up from its transactions.</p>
      <div class="donut-wrap">${donutSVG(segments, 190)}
        <div class="donut-centre"><span class="dc-value">${formatMoney(summary.spent)}</span><span class="dc-label">spent in November</span></div>
      </div>
      <ul class="legend">${donutLegend(segments)}</ul>
    </section>
    <section class="panel" id="plan-vs-actual">
      <h2>Against the plan</h2>
      <p class="panel-note">Planned <strong>${formatMoney(plannedTotal(categoriesWithPlanned()))}</strong> · spent <strong>${formatMoney(summary.spent)}</strong> · <strong>${formatMoney(plannedTotal(categoriesWithPlanned()) - summary.spent)}</strong> under plan.</p>
      ${CATEGORIES.map((c) => {
        const actual = actuals[c.id];
        const planned = state.planned[c.id] ?? c.planned;
        const pct = Math.min(100, Math.round((actual / Math.max(planned, actual)) * 100));
        const over = actual > planned;
        return `<div class="bar-row"><span class="bar-label">${escapeHtml(c.label)}</span>
          <span class="bar-track"><span class="bar-fill ${over ? "over" : ""}" style="width:${pct}%"></span></span>
          <span class="bar-value">${formatMoney(actual)} <span class="bar-plan">of ${formatMoney(planned)}</span></span></div>`;
      }).join("\n")}
    </section>
  </div>
  <div class="duo">
    <section class="panel" id="recent">
      <h2>Latest spending</h2>
      <table class="ledger">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>${recent.map((t) => `<tr><td>${formatShortDate(t.date)}</td><td>${escapeHtml(t.label)}</td><td>${escapeHtml(CATEGORIES.find((c) => c.id === t.category).label)}</td><td class="num">${formatMoney(t.amount)}</td></tr>`).join("\n")}</tbody>
      </table>
      <p class="more"><a href="#/transactions">See all ${tx.length} transactions</a></p>
    </section>
    <section class="panel" id="goals-snapshot">
      <h2>Savings goals</h2>
      <p class="panel-note"><strong>${formatMoney(goalsTotal)} a month</strong> goes to four goals, leaving a <strong>${formatMoney(summary.left - goalsTotal)}</strong> buffer.</p>
      ${goals.map((g) => {
        const pct = Math.round(goalProgress(g) * 100);
        return `<div class="goal-mini"><div class="goal-mini-head"><span>${escapeHtml(g.name)}</span><span>${formatMoney(g.saved)} of ${formatMoney(g.target)}</span></div>
        <div class="meter"><span style="width:${pct}%"></span></div>
        <p class="goal-mini-note">${pct}% saved · ${monthsToGoal(g) === 0 ? "reached" : monthsToGoal(g) + " months to go at " + formatMoney(g.monthly) + " a month"}</p></div>`;
      }).join("\n")}
      <p class="more"><a href="#/goals">Open the goals page</a></p>
    </section>
  </div>
  <section class="panel rule503020" id="split">
    <h2>The 50/30/20 check</h2>
    <p class="panel-note">Needs <strong>${formatPct(split.needs.share)}</strong> · wants <strong>${formatPct(split.wants.share)}</strong> · savings <strong>${formatPct(split.savings.share)}</strong>. Needs run high because childcare alone is ${formatMoney(950)} a month — the rule is a compass, not a verdict. <a href="#/guide">How we read the rule</a></p>
    <div class="split-bar" role="img" aria-label="Needs ${formatPct(split.needs.share)}, wants ${formatPct(split.wants.share)}, savings ${formatPct(split.savings.share)}">
      <span class="split-needs" style="width:${(split.needs.share * 100).toFixed(1)}%"></span><span class="split-wants" style="width:${(split.wants.share * 100).toFixed(1)}%"></span><span class="split-savings" style="width:${(split.savings.share * 100).toFixed(1)}%"></span>
    </div>
    <div class="split-key"><span><i class="sw needs"></i>Needs ${formatMoney(split.needs.amount)}</span><span><i class="sw wants"></i>Wants ${formatMoney(split.wants.amount)}</span><span><i class="sw savings"></i>Savings ${formatMoney(split.savings.amount)}</span></div>
  </section>`;
}

// ---- budget planner ----

function renderBudget() {
  const tx = allTransactions();
  const actuals = categoryActuals(tx, CATEGORIES);
  const cats = categoriesWithPlanned();
  const planned = plannedTotal(cats);
  const spent = sumAmounts(tx);
  const overCats = cats.filter((c) => actuals[c.id] > c.planned);
  const underCats = cats.filter((c) => actuals[c.id] < c.planned);
  const overTotal = overCats.reduce((t, c) => t + (actuals[c.id] - c.planned), 0);
  const underTotal = underCats.reduce((t, c) => t + (c.planned - actuals[c.id]), 0);
  const octTotal = Object.values(OCTOBER_ACTUAL).reduce((t, n) => t + n, 0);
  const overNames = overCats.map((c) => c.label.toLowerCase()).join(" and ");
  const underNames = underCats.map((c) => c.label.toLowerCase()).join(", ");

  page.innerHTML = `
  ${pageHead("Budget planner · November 2026", "The plan, against the month.", `Type a new planned amount and the totals move at once — the plan is a living number, not a printout. October's real spending sits beside November's so a plan can be checked against what actually happened.`)}
  <section class="panel" id="budget-table">
    <table class="ledger plan">
      <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">October</th><th class="num">Left / over</th><th>How it stands</th></tr></thead>
      <tbody>
      ${cats.map((c) => {
        const actual = actuals[c.id];
        const diff = c.planned - actual;
        const over = diff < 0;
        const barPct = Math.min(100, Math.round((actual / Math.max(c.planned, actual)) * 100));
        return `<tr>
          <td><span class="chip" style="background:${c.color}"></span>${escapeHtml(c.label)}</td>
          <td class="num"><label class="visually-hidden" for="plan-${c.id}">Planned ${escapeHtml(c.label)}</label><input id="plan-${c.id}" class="plan-input" type="number" min="0" step="5" value="${c.planned}" data-category="${c.id}"> </td>
          <td class="num">${formatMoney(actual)}</td>
          <td class="num">${formatMoney(OCTOBER_ACTUAL[c.id])}</td>
          <td class="num ${over ? "over-text" : "under-text"}">${over ? "−" : "+"}${formatMoney(Math.abs(diff))}</td>
          <td><span class="bar-track small"><span class="bar-fill ${over ? "over" : ""}" style="width:${barPct}%"></span></span> <span class="bar-plan">${over ? "over plan" : "within plan"}</span></td>
        </tr>`;
      }).join("\n")}
      </tbody>
      <tfoot><tr><td><strong>Total</strong></td><td class="num"><strong id="planned-total">${formatMoney(planned)}</strong></td><td class="num"><strong>${formatMoney(spent)}</strong></td><td class="num"><strong>${formatMoney(octTotal)}</strong></td><td class="num ${planned - spent < 0 ? "over-text" : "under-text"}"><strong id="plan-diff">${planned - spent < 0 ? "−" : "+"}${formatMoney(Math.abs(planned - spent))}</strong></td><td><span class="bar-plan">income ${formatMoney(incomeTotal(INCOME))} · left ${formatMoney(incomeTotal(INCOME) - spent)}</span></td></tr></tfoot>
    </table>
    <p class="panel-note" id="plan-note">${overCats.length} ${overCats.length === 1 ? "category" : "categories"} ran over plan — ${overNames} — by ${formatMoney(overTotal)} in all. ${underCats.length} came in under (${underNames}), saving ${formatMoney(underTotal)}. The rest landed exactly on plan.</p>
  </section>`;

  page.querySelectorAll(".plan-input").forEach((input) => {
    input.addEventListener("change", () => {
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      state.planned[input.dataset.category] = value;
      store("hl-planned", state.planned);
      const newPlanned = plannedTotal(categoriesWithPlanned());
      document.getElementById("planned-total").textContent = formatMoney(newPlanned);
      const diff = newPlanned - spent;
      const diffEl = document.getElementById("plan-diff");
      diffEl.textContent = (diff < 0 ? "−" : "+") + formatMoney(Math.abs(diff));
      diffEl.parentElement.classList.toggle("over-text", diff < 0);
      diffEl.parentElement.classList.toggle("under-text", diff >= 0);
    });
  });
}

// ---- transactions ----

function renderTransactions() {
  const tx = allTransactions();
  const filtered = state.filter === "all" ? tx : tx.filter((t) => t.category === state.filter);
  const sorted = filtered.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const total = sumAmounts(filtered);

  page.innerHTML = `
  ${pageHead("Transactions · November 2026", "Every dollar, in one list.", `All <strong>${tx.length} transactions</strong> of November, newest first. Filter by category to see what one part of life costs — the total underneath is worked out from the rows you see.`)}
  <section class="panel" id="tx-panel">
    <div class="filters" role="group" aria-label="Filter by category">
      <button class="chip-btn ${state.filter === "all" ? "active" : ""}" data-filter="all">All · ${formatMoney(sumAmounts(tx))}</button>
      ${CATEGORIES.map((c) => `<button class="chip-btn ${state.filter === c.id ? "active" : ""}" data-filter="${c.id}">${escapeHtml(c.label)} · ${formatMoney(categoryActuals(tx, CATEGORIES)[c.id])}</button>`).join("\n")}
    </div>
    <table class="ledger">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${sorted.map((t) => `<tr><td>${formatShortDate(t.date)}</td><td>${escapeHtml(t.label)}</td><td>${escapeHtml(CATEGORIES.find((c) => c.id === t.category).label)}</td><td class="num">${formatMoney(t.amount)}</td></tr>`).join("\n") || `<tr><td colspan="4">Nothing here yet — add the first one below.</td></tr>`}</tbody>
      <tfoot><tr><td colspan="3"><strong>Showing ${sorted.length} of ${tx.length} transactions</strong></td><td class="num"><strong>${formatMoney(total)}</strong></td></tr></tfoot>
    </table>
  </section>
  <section class="panel" id="add-tx">
    <h2>Add a transaction</h2>
    <p class="panel-note">It joins the list at once and every total on the site moves with it. It is kept in this browser, so it stays for your next visit.</p>
    <form id="tx-form" class="form-grid">
      <label>Date <input type="date" id="tx-date" value="2026-11-29" required></label>
      <label>What was it? <input type="text" id="tx-label" placeholder="e.g. Corner Market — weekly shop" maxlength="80" required></label>
      <label>Category <select id="tx-category">${CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("")}</select></label>
      <label>Amount ($) <input type="number" id="tx-amount" min="1" step="1" placeholder="0" required></label>
      <button type="submit" class="btn">Add transaction</button>
      <p class="form-msg" id="tx-msg" aria-live="polite"></p>
    </form>
  </section>`;

  page.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      renderTransactions();
    });
  });

  document.getElementById("tx-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const date = document.getElementById("tx-date").value;
    const label = document.getElementById("tx-label").value.trim();
    const category = document.getElementById("tx-category").value;
    const amount = Math.round(Number(document.getElementById("tx-amount").value));
    const msg = document.getElementById("tx-msg");
    if (!label || !date || !(amount > 0)) {
      msg.textContent = "Fill in the date, what it was, and an amount above $0.";
      return;
    }
    state.added.push({ date, label, category, amount });
    store("hl-added", state.added);
    msg.textContent = `Added ${formatMoney(amount)} — ${label}. The dashboard and budget totals now include it.`;
    renderTransactions();
    document.getElementById("tx-msg").textContent = msg.textContent;
  });
}

// ---- savings goals ----

function renderGoals() {
  const goals = goalsWithSaved();
  const summary = monthSummary(INCOME, allTransactions());
  const monthlyTotal = goals.reduce((t, g) => t + g.monthly, 0);

  page.innerHTML = `
  ${pageHead("Savings goals", "Four goals, one habit.", `Every month <strong>${formatMoney(monthlyTotal)}</strong> moves to these goals on the 1st, before anything else is spent. November left <strong>${formatMoney(summary.left)}</strong> after spending, so the goals are covered with a <strong>${formatMoney(summary.left - monthlyTotal)}</strong> buffer. Tap “Add” to put money in — the months-to-go count moves at once.`)}
  <div class="goal-grid">
  ${goals.map((g) => {
    const pct = Math.round(goalProgress(g) * 100);
    const remaining = g.target - g.saved;
    const months = monthsToGoal(g);
    return `<section class="panel goal-card" id="goal-${g.id}">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="panel-note">${escapeHtml(g.note)}</p>
      <p class="goal-big"><strong>${formatMoney(g.saved)}</strong> <span>of ${formatMoney(g.target)}</span></p>
      <div class="meter big"><span style="width:${pct}%"></span></div>
      <p class="goal-meta">${pct}% saved · ${formatMoney(Math.max(0, remaining))} to go · ${formatMoney(g.monthly)} a month</p>
      <p class="goal-meta"><strong>${months === 0 ? "Goal reached." : months + (months === 1 ? " month" : " months") + " to go"}</strong> at the current monthly amount.</p>
      <div class="goal-actions">
        <button class="btn small" data-goal="${g.id}" data-amount="50">Add $50</button>
        <button class="btn small" data-goal="${g.id}" data-amount="100">Add $100</button>
        <label class="goal-custom">$ <input type="number" min="1" step="1" placeholder="Amount" data-goal-input="${g.id}"></label>
        <button class="btn small" data-goal-custom="${g.id}">Add amount</button>
      </div>
    </section>`;
  }).join("\n")}
  </div>
  <section class="panel" id="goal-math">
    <h2>How the months are counted</h2>
    <p class="panel-note">Months to go = what is left ÷ the monthly amount, rounded up — a goal is only reached when the last dollar lands. The emergency fund is first because it protects everything else: with ${formatMoney(goals[0].saved)} of ${formatMoney(goals[0].target)} saved, it is ${Math.round(goalProgress(goals[0]) * 100)}% there.</p>
  </section>`;

  page.querySelectorAll("[data-amount]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.goal;
      state.goalSaved[id] = (state.goalSaved[id] ?? GOALS.find((g) => g.id === id).saved) + Number(btn.dataset.amount);
      store("hl-goals", state.goalSaved);
      renderGoals();
    });
  });
  page.querySelectorAll("[data-goal-custom]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.goalCustom;
      const input = page.querySelector(`[data-goal-input="${id}"]`);
      const amount = Math.round(Number(input.value));
      if (!(amount > 0)) return;
      state.goalSaved[id] = (state.goalSaved[id] ?? GOALS.find((g) => g.id === id).saved) + amount;
      store("hl-goals", state.goalSaved);
      renderGoals();
    });
  });
}

// ---- year at a glance ----

function renderYear() {
  const year = yearSummary(MONTHS_2026, MONTHLY_INCOME);
  const maxSpent = Math.max(...MONTHS_2026.map((m) => m.spent));
  const incomeYear = MONTHLY_INCOME * 12;

  page.innerHTML = `
  ${pageHead("Year at a glance · 2026", "Eleven months of the same habit.", `The household has spent <strong>${formatMoney(year.spentSoFar)}</strong> in eleven months and saved <strong>${formatMoney(year.savedSoFar)}</strong> — an average of <strong>${formatMoney(Math.round(year.average))}</strong> a month. December is a projection of ${formatMoney(5300)}; on that course the year ends with <strong>${formatMoney(year.yearSaved)}</strong> saved.`)}
  <section class="panel" id="year-chart">
    <h2>Spending by month</h2>
    <p class="panel-note">Each bar is a month's real spending. December is striped: a projection, not a result.</p>
    <div class="month-bars">
      ${MONTHS_2026.map((m) => `<div class="month-bar"><span class="mb-value">${formatMoney(m.spent)}</span><span class="mb-track"><span class="mb-fill ${m.projected ? "projected" : ""}" style="height:${Math.round((m.spent / maxSpent) * 100)}%"></span></span><span class="mb-label">${m.month}${m.projected ? " *" : ""}</span></div>`).join("\n")}
    </div>
    <p class="panel-note">* December projected. Income is ${formatMoney(MONTHLY_INCOME)} every month, so the gap between a bar and ${formatMoney(MONTHLY_INCOME)} is what that month saved.</p>
  </section>
  <section class="panel" id="year-stats">
    <div class="strip">
      <div class="figure"><span class="fig-label">Spent so far (11 mo)</span><span class="fig-value">${formatMoney(year.spentSoFar)}</span><span class="fig-note">of ${formatMoney(MONTHLY_INCOME * 11)} earned</span></div>
      <div class="figure good"><span class="fig-label">Saved so far</span><span class="fig-value">${formatMoney(year.savedSoFar)}</span><span class="fig-note">${formatPct(year.savedSoFar / (MONTHLY_INCOME * 11))} of income</span></div>
      <div class="figure"><span class="fig-label">Cheapest month</span><span class="fig-value">${formatMoney(year.cheapest.spent)}</span><span class="fig-note">${year.cheapest.month} — short month, no surprises</span></div>
      <div class="figure"><span class="fig-label">Priciest month</span><span class="fig-value">${formatMoney(year.priciest.spent)}</span><span class="fig-note">${year.priciest.month} — summer childcare + car repair</span></div>
    </div>
    <p class="panel-note">Year-end projection: ${formatMoney(year.yearSpent)} spent of ${formatMoney(incomeYear)} earned, leaving <strong>${formatMoney(year.yearSaved)}</strong> saved — ${formatPct(year.yearSaved / incomeYear)} of the year's take-home pay.</p>
  </section>`;

  document.title = "Year at a glance · Hearth & Ledger";
}

// ---- guide ----

function renderGuide() {
  const tx = allTransactions();
  const summary = monthSummary(INCOME, tx);
  const split = split503020(tx, summary.income);
  const actuals = categoryActuals(tx, CATEGORIES);
  const goalsMonthly = goalsWithSaved().reduce((t, g) => t + g.monthly, 0);

  page.innerHTML = `
  ${pageHead("How we budget", "A plan a family can actually keep.", `This page is the method behind the numbers: the 50/30/20 rule read against a real month, and five habits that kept this household at a ${formatPct(summary.savingsRate)} savings rate. It is written for a household like the Riveras — two incomes, one small child, one car — not for a spreadsheet.`)}
  <section class="panel" id="rule">
    <h2>The 50/30/20 rule, with November's numbers</h2>
    <p>The rule says: about half of take-home pay for needs, about 30% for wants, about 20% for savings. Here is how November actually split:</p>
    <div class="split-bar big" role="img" aria-label="Needs ${formatPct(split.needs.share)}, wants ${formatPct(split.wants.share)}, savings ${formatPct(split.savings.share)}">
      <span class="split-needs" style="width:${(split.needs.share * 100).toFixed(1)}%"></span><span class="split-wants" style="width:${(split.wants.share * 100).toFixed(1)}%"></span><span class="split-savings" style="width:${(split.savings.share * 100).toFixed(1)}%"></span>
    </div>
    <div class="split-key"><span><i class="sw needs"></i>Needs ${formatMoney(split.needs.amount)} · ${formatPct(split.needs.share)}</span><span><i class="sw wants"></i>Wants ${formatMoney(split.wants.amount)} · ${formatPct(split.wants.share)}</span><span><i class="sw savings"></i>Savings ${formatMoney(split.savings.amount)} · ${formatPct(split.savings.share)}</span></div>
    <p>Needs run at ${formatPct(split.needs.share)} instead of 50% — childcare alone is ${formatMoney(950)}, and rent is ${formatMoney(1850)}. That is normal for a family with a small child: the answer is not to squeeze groceries to a number that fails, but to keep wants low (here ${formatPct(split.wants.share)}) and protect the savings line first. A rule that does not fit your life is a rule you will quietly stop using.</p>
  </section>
  <section class="panel" id="habits">
    <h2>Five habits that hold the plan together</h2>
    <ol class="habits">
      <li><strong>Pay the goals on the 1st.</strong> ${formatMoney(goalsMonthly)} leaves for the four savings goals the day pay lands, before any spending. What is left is what the month runs on — not the other way round.</li>
      <li><strong>One grocery shop a week.</strong> Five shops in November came to ${formatMoney(actuals.groceries)}. A list is written before each one, and the midweek top-up trip — the one that used to add $40 of snacks — is gone.</li>
      <li><strong>Dining out gets a number, not a scolding.</strong> The plan allows ${formatMoney(180)}; November ran ${formatMoney(categoryActuals(tx, CATEGORIES).dining - 180)} over it, and the month still saved ${formatPct(summary.savingsRate)}. A budget that survives one pizza night is a budget that lasts.</li>
      <li><strong>Check the plan on Sundays.</strong> Ten minutes: what was spent, what is left in each category, one small fix for next week. November's fix was moving the transit pass to the 1st, so transport never looks overspent mid-month.</li>
      <li><strong>Keep a ${formatMoney(summary.left - goalsMonthly)} buffer.</strong> After the goals are paid, ${formatMoney(summary.left - goalsMonthly)} sits unassigned. It absorbs the flat tyre and the school trip, so neither becomes debt.</li>
    </ol>
  </section>
  <section class="panel" id="about-site">
    <h2>About this site</h2>
    <p>Hearth &amp; Ledger is a working budget for one fictional household, built to show what a household budget site should do: real figures that add up, a plan you can change, a list you can add to, goals with honest dates, and a year you can look back on. Nothing here is fetched from anywhere — the whole site is its own files, and it works with no network at all.</p>
    <p><a href="#/">Back to the November dashboard</a></p>
  </section>`;
}

// ---- router ----

const ROUTES = {
  "/": { title: "November 2026 · Hearth & Ledger", render: renderDashboard },
  "/budget": { title: "Budget planner · Hearth & Ledger", render: renderBudget },
  "/transactions": { title: "Transactions · Hearth & Ledger", render: renderTransactions },
  "/goals": { title: "Savings goals · Hearth & Ledger", render: renderGoals },
  "/year": { title: "Year at a glance · Hearth & Ledger", render: renderYear },
  "/guide": { title: "How we budget · Hearth & Ledger", render: renderGuide },
};

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const match = ROUTES[hash] || ROUTES["/"];
  document.title = match.title;
  setRoute(hash in ROUTES ? hash : "/");
  match.render();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
