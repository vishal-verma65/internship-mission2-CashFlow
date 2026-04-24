export let salary = 0;
export let expenses = []; // [{ name: string, amount: number }]
export let conversionRate = 1;
export let currencySymbol = '₹';
export let currencyTarget = 'INR';

//*setters
export function setSalary(val) {
  salary = parseFloat(val) || 0;
  save();
}

export function addExpense(name, amount) {
  expenses.push({ name, amount });
  save();
}

export function deleteExpense(index) {
  expenses.splice(index, 1);
  save();
}

export function setCurrency(target, rate, symbol) {
  currencyTarget = target;
  conversionRate = rate;
  currencySymbol = symbol;
}

//*helpers
export function totalExpenses() {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function balance() {
  return salary - totalExpenses();
}

// Format a raw INR value for display in the current currency
export function fmt(inrValue) {
  const converted = inrValue * conversionRate;
  return `${currencySymbol}${converted.toFixed(conversionRate === 1 ? 0 : 2)}`;
}

// Format for PDF (jsPDF doesn't support Unicode rupee symbol properly)
export function fmtPDF(inrValue) {
  const converted = inrValue * conversionRate;
  const symbol = currencyTarget === 'INR' ? 'Rs. ' : currencySymbol;
  return `${symbol}${converted.toFixed(conversionRate === 1 ? 0 : 2)}`;
}

//* Persistence
const KEY_SALARY = 'cf_salary';
const KEY_EXPENSES = 'cf_expenses';

export function save() {
  localStorage.setItem(KEY_SALARY, salary);
  localStorage.setItem(KEY_EXPENSES, JSON.stringify(expenses));
}

export function load() {
  salary = parseFloat(localStorage.getItem(KEY_SALARY)) || 0;
  expenses = JSON.parse(localStorage.getItem(KEY_EXPENSES) || '[]') || [];
}