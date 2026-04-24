import "./style.css";
import * as state from './js/state.js';
import * as ui from './js/ui.js';
import { initChart }from './js/chart.js';
import { convertCurrency } from './js/currency.js';
import { downloadPDF } from './js/pdf.js';

//*initial bootstrap
state.load(); // restore from localStorage
ui.render(); // paint the initial UI
initChart(); // mount Chart.js (listens to cf:update internally)

//salary input
window.updateSalary = function () {
  const val = document.getElementById('salaryInput').value;
  state.setSalary(val);
  ui.render();
  document.dispatchEvent(new Event('cf:update'));
};

//expenses section
window.addExpense = function () {
  const nameEl= document.getElementById('expName');
  const amountEl= document.getElementById('expAmount');

  const name= nameEl.value.trim();
  const amount = parseFloat(amountEl.value);

  if (!name) {
    ui.showError('Expense name is required.');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    ui.showError('Enter a valid positive amount.');
    return;
  }

  ui.clearError();
  state.addExpense(name, amount);

  nameEl.value= '';
  amountEl.value = '';
  nameEl.focus();

  ui.render();
  document.dispatchEvent(new Event('cf:update'));
};

//*explicitly allowing enter key to work 
document.getElementById('expAmount').addEventListener('keydown', e => {
  if (e.key === 'Enter') window.addExpense();
});

document.getElementById('expName').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('expAmount').focus();
});


window.convertCurrency = convertCurrency; //currency function
window.downloadPDF = downloadPDF; //pdf function