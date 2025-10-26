// Profile Heatmap (simple mock, can be replaced with a library like cal-heatmap)
function renderHeatmap() {
  const heatmapWrapper = document.getElementById('profile-heatmap');
  if (!heatmapWrapper) return;
  const grid = heatmapWrapper.querySelector('.heatmap-grid');
  if (!grid) return;

  // Create a calendar-like heatmap: 52 weeks (columns) x 7 days (rows)
  grid.innerHTML = '';
  const weeks = 52;
  const today = new Date();
  // start date so the last column ends on today
  const totalDays = weeks * 7;
  const startDate = new Date();
  startDate.setDate(today.getDate() - (totalDays - 1));

  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(startDate);
      cellDate.setDate(startDate.getDate() + (w * 7 + d));
      // Mock intensity: randomized for demo; replace with real data mapping
      const r = Math.random();
      let level = 0;
      if (r > 0.96) level = 4;
      else if (r > 0.9) level = 3;
      else if (r > 0.75) level = 2;
      else if (r > 0.5) level = 1;

      const cell = document.createElement('div');
      cell.className = 'heat-cell' + (level ? ` level-${level}` : '');
      cell.title = `${cellDate.toISOString().slice(0,10)} — ${level ? 'Active' : 'No activity'}`;
      grid.appendChild(cell);
    }
  }
}

// Chart.js: Most Common Tasks
function renderTasksChart() {
  const ctx = document.getElementById('tasksChart').getContext('2d');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Run', 'Read', 'Meditate', 'Code', 'Workout'],
      datasets: [{
        label: 'Times Done',
        data: [32, 28, 21, 18, 15],
        backgroundColor: '#14b8a6',
        borderRadius: 8
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: '#222' } } }
    }
  });
}

// Chart.js: Completion Rate
function renderCompletionChart() {
  const ctx = document.getElementById('completionChart').getContext('2d');
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Completed', 'Remaining'],
      datasets: [{
        data: [87, 13],
        backgroundColor: ['#7c3aed', 'rgba(255,255,255,0.06)'],
        borderWidth: 0
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      cutout: '70%'
    }
  });
}

// Render all analytics on page load
window.addEventListener('DOMContentLoaded', () => {
  renderHeatmap();
  renderTasksChart();
  renderCompletionChart();
});
