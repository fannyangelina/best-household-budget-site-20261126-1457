// Hearth & Ledger — the budget maths. Every figure on the site comes from
// these small pure functions, so a number is never typed twice and a total
// is never hand-added. All amounts are whole US dollars.

export function sumAmounts(rows) {
  return rows.reduce((total, row) => total + row.amount, 0);
}

export function incomeTotal(incomeRows) {
  return sumAmounts(incomeRows);
}

export function categoryActual(transactions, categoryId) {
  return transactions
    .filter((t) => t.category === categoryId)
    .reduce((total, t) => total + t.amount, 0);
}

export function categoryActuals(transactions, categories) {
  const out = {};
  for (const c of categories) out[c.id] = categoryActual(transactions, c.id);
  return out;
}

export function plannedTotal(categories) {
  return categories.reduce((total, c) => total + c.planned, 0);
}

// The month in one object: what came in, what went out, what is left,
// and the share of income that was saved.
export function monthSummary(incomeRows, transactions) {
  const income = incomeTotal(incomeRows);
  const spent = sumAmounts(transactions);
  const left = income - spent;
  const savingsRate = income === 0 ? 0 : left / income;
  return { income, spent, left, savingsRate };
}

// Whole months until a goal is reached at its monthly contribution.
// A goal already reached takes 0 months; a goal with no monthly
// contribution never arrives, so it reports Infinity.
export function monthsToGoal(goal) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return 0;
  if (goal.monthly <= 0) return Infinity;
  return Math.ceil(remaining / goal.monthly);
}

export function goalProgress(goal) {
  return goal.target === 0 ? 0 : goal.saved / goal.target;
}

// The 50/30/20 split of this month's actual spending: needs are the
// must-pay categories, wants are the nice-to-haves, savings is what is
// left of income. Each entry carries its dollars and its share of income.
export function split503020(transactions, income) {
  const needsIds = new Set(["housing", "groceries", "transport", "utilities", "childcare", "health"]);
  const wantsIds = new Set(["dining", "fun", "household", "subscriptions"]);
  let needs = 0;
  let wants = 0;
  for (const t of transactions) {
    if (needsIds.has(t.category)) needs += t.amount;
    else if (wantsIds.has(t.category)) wants += t.amount;
  }
  const spent = needs + wants;
  const savings = income - spent;
  const share = (n) => (income === 0 ? 0 : n / income);
  return {
    needs: { amount: needs, share: share(needs) },
    wants: { amount: wants, share: share(wants) },
    savings: { amount: savings, share: share(savings) },
  };
}

// Year roll-up from the monthly totals: spent and saved so far, the
// monthly average, the cheapest and priciest months, and the year-end
// projection once December's estimate is included.
export function yearSummary(months, monthlyIncome) {
  const done = months.filter((m) => !m.projected);
  const spentSoFar = done.reduce((t, m) => t + m.spent, 0);
  const incomeSoFar = monthlyIncome * done.length;
  const savedSoFar = incomeSoFar - spentSoFar;
  const average = done.length === 0 ? 0 : spentSoFar / done.length;
  const cheapest = done.reduce((a, b) => (b.spent < a.spent ? b : a), done[0]);
  const priciest = done.reduce((a, b) => (b.spent > a.spent ? b : a), done[0]);
  const projected = months.find((m) => m.projected);
  const yearSpent = spentSoFar + (projected ? projected.spent : 0);
  const yearSaved = monthlyIncome * 12 - yearSpent;
  return {
    monthsDone: done.length,
    spentSoFar,
    savedSoFar,
    average,
    cheapest,
    priciest,
    yearSpent,
    yearSaved,
  };
}

// "$5,174" — whole dollars, with thousands separators. No cents anywhere:
// a household budget that shows cents pretends to a precision it has not got.
export function formatMoney(n) {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? "-" : "";
  return sign + "$" + Math.abs(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// "19.2%" — one decimal, the way a savings rate reads.
export function formatPct(fraction) {
  return (fraction * 100).toFixed(1) + "%";
}

// "Nov 2" — short date for the transactions table.
export function formatShortDate(iso) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = iso.split("-");
  return months[Number(parts[1]) - 1] + " " + Number(parts[2]);
}
