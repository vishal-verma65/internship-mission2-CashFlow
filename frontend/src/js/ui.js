import * as state from './state.js';

//*element refs (grabbed once) 
const elSalary = document.getElementById('displaySalary');
const elExpenses = document.getElementById('displayExpenses');
const elBalance= document.getElementById('displayBalance');
const elList = document.getElementById('expenseList');
const elEmpty = document.getElementById('emptyMsg');
const elAlert = document.getElementById('budgetAlert');
const elNegative = document.getElementById('budgetNegative');
const elClear = document.getElementById('budgetCleared');
const elProgressBar = document.getElementById('progressBar');
const elProgressLbl = document.getElementById('progressLabel');
const elError = document.getElementById('errorMsg');
const elSalaryInput = document.getElementById('salaryInput');

export function render() {
  const totalExp = state.totalExpenses();
  const remaining = state.balance();

  //summary
  elSalary.textContent = state.fmt(state.salary);
  elExpenses.textContent = state.fmt(totalExp);
  elBalance.textContent = state.fmt(remaining);

  //salary input field (restore on load)
  if (state.salary) elSalaryInput.value = state.salary;

  //expense list
  renderList();

  //budget alert
  renderAlert(remaining);

  //progress bar
  renderProgress(totalExp);
}

function renderList() {
  elList.innerHTML = '';

  if (state.expenses.length === 0) {
    elEmpty.classList.remove('hidden');
    return;
  }

  elEmpty.classList.add('hidden');

  state.expenses.forEach((e, i) => {
    const li = document.createElement('li');
    li.className = 'expense-item';
    li.innerHTML = `
      <span class="exp-name">${escHtml(e.name)}</span>
      <span class="exp-amount">${state.fmt(e.amount)}</span>
      <button class="del-btn" data-index="${i}" title="Remove">✕</button>
    `;
    elList.appendChild(li);
  });

  //delete delegation
  elList.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      state.deleteExpense(idx);
      render();
      // chart is updated via main.js listener
      document.dispatchEvent(new Event('cf:update'));
    });
  });
}

function renderAlert(remaining) {
  const threshold = state.salary > 0 && remaining < state.salary * 0.1 && remaining > 0;
  elAlert.classList.toggle('hidden', !threshold);

  const cleared = state.salary > 0 && remaining === 0;
  elClear.classList.toggle('hidden', !cleared);

  const negativeThreshold = remaining < 0 ;
  elNegative.classList.toggle('hidden', !negativeThreshold);
  elBalance.classList.toggle('text-danger', threshold);
}

function renderProgress(totalExp) {
  if (state.salary <= 0) {
    elProgressBar.style.width = '0%';
    elProgressLbl.textContent = '0%';
    elProgressBar.className = 'progress-fill';
    return;
  }

  const pct = Math.min((totalExp / state.salary) * 100, 100);
  elProgressBar.style.width = `${pct}%`;
  elProgressLbl.textContent = `${Math.round(pct)}%`;

  elProgressBar.className = 'progress-fill';
  if (pct >= 100) elProgressBar.classList.add('over');
  else if (pct >= 75) elProgressBar.classList.add('warn');
}

//*error helpers
export function showError(msg) {
  elError.textContent = msg;
  elError.classList.remove('hidden');
}

export function clearError() {
  elError.classList.add('hidden');
}

//*utility
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}