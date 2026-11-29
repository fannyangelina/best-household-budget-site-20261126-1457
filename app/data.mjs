// Hearth & Ledger — the Rivera household's real November 2026 figures.
// Every number below is one source of truth: totals on the site are computed
// from these rows, never typed twice. Amounts are whole US dollars.

export const HOUSEHOLD = {
  name: "The Rivera household",
  members: "Maya & Jordan, and Leo (age 4)",
  month: "November 2026",
  currency: "USD",
};

export const INCOME = [
  { source: "Maya — teaching, take-home pay", amount: 3800 },
  { source: "Jordan — warehouse shifts, take-home pay", amount: 2600 },
];

// Planned budget for November, per category. "actual" is never typed here:
// it is the sum of the month's transactions in that category.
export const CATEGORIES = [
  { id: "housing", label: "Housing", planned: 1850, color: "#2e5e4e" },
  { id: "groceries", label: "Groceries", planned: 720, color: "#7c9a3f" },
  { id: "dining", label: "Dining out", planned: 180, color: "#c07a2a" },
  { id: "transport", label: "Transport", planned: 340, color: "#3e6e8e" },
  { id: "utilities", label: "Utilities", planned: 290, color: "#8a6d3b" },
  { id: "childcare", label: "Childcare", planned: 950, color: "#9b5b7a" },
  { id: "health", label: "Health & insurance", planned: 420, color: "#4a7a6f" },
  { id: "fun", label: "Fun & personal", planned: 240, color: "#b3402e" },
  { id: "household", label: "Household & clothing", planned: 160, color: "#6b6b8e" },
  { id: "subscriptions", label: "Subscriptions", planned: 85, color: "#5b7a8a" },
];

// What October actually cost, per category, for the budget page's comparison.
export const OCTOBER_ACTUAL = {
  housing: 1850,
  groceries: 712,
  dining: 196,
  transport: 341,
  utilities: 288,
  childcare: 950,
  health: 420,
  fun: 203,
  household: 171,
  subscriptions: 85,
};

// Every November transaction. Category sums must equal the month's actuals:
// housing 1850, groceries 698, dining 214, transport 326, utilities 301,
// childcare 950, health 420, fun 187, household 143, subscriptions 85.
export const TRANSACTIONS = [
  { date: "2026-11-01", label: "Rent — Maple Court apartment", category: "housing", amount: 1800 },
  { date: "2026-11-01", label: "Daycare — Little Acorns, November", category: "childcare", amount: 950 },
  { date: "2026-11-02", label: "Streaming service", category: "subscriptions", amount: 15 },
  { date: "2026-11-02", label: "Music streaming", category: "subscriptions", amount: 11 },
  { date: "2026-11-02", label: "Corner Market — weekly shop", category: "groceries", amount: 142 },
  { date: "2026-11-03", label: "Renter's insurance", category: "housing", amount: 50 },
  { date: "2026-11-04", label: "Fuel — Shell, Route 9", category: "transport", amount: 58 },
  { date: "2026-11-05", label: "Electric bill — City Power", category: "utilities", amount: 128 },
  { date: "2026-11-06", label: "Water bill", category: "utilities", amount: 64 },
  { date: "2026-11-07", label: "Pizza night — Tony's", category: "dining", amount: 46 },
  { date: "2026-11-08", label: "Corner Market — weekly shop", category: "groceries", amount: 168 },
  { date: "2026-11-08", label: "Movie night — cinema", category: "fun", amount: 54 },
  { date: "2026-11-09", label: "Monthly transit pass", category: "transport", amount: 90 },
  { date: "2026-11-10", label: "Internet — Fiber 200", category: "utilities", amount: 109 },
  { date: "2026-11-11", label: "Fuel — Shell, Route 9", category: "transport", amount: 62 },
  { date: "2026-11-12", label: "Pharmacy — Leo's cough syrup", category: "health", amount: 38 },
  { date: "2026-11-13", label: "Cleaning supplies", category: "household", amount: 47 },
  { date: "2026-11-14", label: "Taco truck — lunch", category: "dining", amount: 38 },
  { date: "2026-11-15", label: "Corner Market — weekly shop", category: "groceries", amount: 154 },
  { date: "2026-11-15", label: "Cloud storage", category: "subscriptions", amount: 9 },
  { date: "2026-11-16", label: "Bookshop — two picture books", category: "fun", amount: 41 },
  { date: "2026-11-17", label: "Local news subscription", category: "subscriptions", amount: 12 },
  { date: "2026-11-18", label: "Fuel — Shell, Route 9", category: "transport", amount: 55 },
  { date: "2026-11-19", label: "Health insurance premium", category: "health", amount: 382 },
  { date: "2026-11-20", label: "Winter coats — Leo", category: "household", amount: 96 },
  { date: "2026-11-21", label: "Family dinner — Rosa's Kitchen", category: "dining", amount: 82 },
  { date: "2026-11-21", label: "Meal-planning app", category: "subscriptions", amount: 18 },
  { date: "2026-11-22", label: "Corner Market — weekly shop", category: "groceries", amount: 141 },
  { date: "2026-11-23", label: "Park picnic supplies", category: "fun", amount: 29 },
  { date: "2026-11-25", label: "Fuel — Shell, Route 9", category: "transport", amount: 61 },
  { date: "2026-11-26", label: "Board game — gift for Leo", category: "fun", amount: 63 },
  { date: "2026-11-27", label: "Coffee & pastries — bakery", category: "dining", amount: 48 },
  { date: "2026-11-28", label: "Corner Market — weekly shop", category: "groceries", amount: 93 },
  { date: "2026-11-28", label: "Fitness app", category: "subscriptions", amount: 20 },
];

// Savings goals. monthsToGoal is computed, never typed: ceil((target - saved) / monthly).
export const GOALS = [
  { id: "emergency", name: "Emergency fund", note: "Six months of essentials, for a layoff or a broken car.", target: 12000, saved: 8400, monthly: 400 },
  { id: "vacation", name: "Beach trip — July", note: "A week at the coast: cabin, fuel, food, and ice cream.", target: 2400, saved: 1650, monthly: 150 },
  { id: "car", name: "Next car — down payment", note: "The old hatchback is on its last legs.", target: 5000, saved: 1200, monthly: 250 },
  { id: "college", name: "Leo's college starter", note: "A small start, added to every month without fail.", target: 10000, saved: 2300, monthly: 200 },
];

// What the household spent each month of 2026. December is a projection.
export const MONTHS_2026 = [
  { month: "Jan", spent: 5480, projected: false },
  { month: "Feb", spent: 4960, projected: false },
  { month: "Mar", spent: 5210, projected: false },
  { month: "Apr", spent: 5050, projected: false },
  { month: "May", spent: 5390, projected: false },
  { month: "Jun", spent: 5120, projected: false },
  { month: "Jul", spent: 5640, projected: false },
  { month: "Aug", spent: 5310, projected: false },
  { month: "Sep", spent: 5180, projected: false },
  { month: "Oct", spent: 5216, projected: false },
  { month: "Nov", spent: 5174, projected: false },
  { month: "Dec", spent: 5300, projected: true },
];

export const MONTHLY_INCOME = 6400;
