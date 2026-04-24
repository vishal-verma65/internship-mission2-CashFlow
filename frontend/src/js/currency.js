import * as state from './state.js';
import { render } from './ui.js';

const API_BASE = 'https://open.er-api.com/v6/latest/INR';

const SYMBOL_MAP = {
  INR: '₹',
  USD: '$',
  EUR: '€',
};

//loading indicator refs
let selectEl = null;

export async function convertCurrency() {
  selectEl = selectEl || document.getElementById('currencySelect');
  const target = selectEl.value;

  // INR → no API call needed
  if (target === 'INR') {
    state.setCurrency('INR', 1, '₹');
    render();
    document.dispatchEvent(new Event('cf:update'));
    return;
  }

  //show loading state on select
  selectEl.disabled = true;

  try {
    const res  = await fetch(`${API_BASE}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const rate = data.rates[target];

    if (!rate) throw new Error('Rate not found in response');

    state.setCurrency(target, rate, SYMBOL_MAP[target] || target);
    render();
    document.dispatchEvent(new Event('cf:update'));

  } catch (err) {
    console.error('[currency] Fetch failed:', err);
    // Revert select to previous currency
    selectEl.value = state.currencyTarget;
    showCurrencyError();
  } finally {
    selectEl.disabled = false;
  }
}

//*error toast
function showCurrencyError() {
  let toast = document.getElementById('currencyToast');

  if (!toast) {
    toast = document.createElement('p');
    toast.id = 'currencyToast';
    toast.style.cssText = `
      position: fixed; bottom: 1.5rem; right: 1.5rem;
      background: #1a1a1a; border: 1px solid #f07060;
      color: #f07060; font-family: 'JetBrains Mono', monospace;
      font-size: 11px; padding: 8px 14px; border-radius: 5px;
      z-index: 999; opacity: 0; transition: opacity 0.2s;
    `;
    document.body.appendChild(toast);
  }

  toast.textContent = '⚠ Currency fetch failed. Check connection.';
  toast.style.opacity = '1';

  setTimeout(() => { toast.style.opacity = '0'; }, 3000);
}