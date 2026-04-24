import { Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

import * as state from './state.js';

let chartInstance = null;

const COLORS = {
  expenses: '#f07060',
  remaining: '#90e0a0',
  empty: '#2e2e2e',
};

export function initChart() {
  const canvas = document.getElementById('myChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  chartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: buildData(),
    options: {
      cutout: '68%',
      responsive: false,
      animation: { duration: 350 },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            color: '#888888',
            font: { family: "'JetBrains Mono', monospace", size: 10 },
            boxWidth: 10,
            padding: 12,
          },
        },
        tooltip: {
          callbacks: {
            label(ctx) {
              return ` ${state.fmt(ctx.raw)}`;
            },
          },
          backgroundColor: '#1a1a1a',
          borderColor: '#2e2e2e',
          borderWidth: 1,
          titleColor: '#e8e8e0',
          bodyColor: '#888888',
          titleFont: { family: "'JetBrains Mono', monospace", size: 11 },
          bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
        },
      },
    },
  });

  document.addEventListener('cf:update', updateChart);
}

function updateChart() {
  if (!chartInstance) return;

  const d = buildData();
  chartInstance.data.labels = d.labels;
  chartInstance.data.datasets[0].data = d.datasets[0].data;
  chartInstance.data.datasets[0].backgroundColor = d.datasets[0].backgroundColor;
  chartInstance.update();
}

function buildData() {
  const totalExp = state.totalExpenses();
  const remaining = state.balance();

  if (state.salary <= 0 && totalExp === 0) {
    return {
      labels: ['No data'],
      datasets: [{
        data: [1],
        backgroundColor: [COLORS.empty],
        borderWidth: 0,
      }],
    };
  }

  const safeRemaining = Math.max(remaining, 0);

  return {
    labels: ['Spent', 'Remaining'],
    datasets: [{
      data: [totalExp, safeRemaining],
      backgroundColor: [COLORS.expenses, COLORS.remaining],
      borderWidth: 0,
      hoverOffset: 4,
    }],
  };
}