// Alternate UI helpers: layout toggle and today's panels
document.addEventListener('DOMContentLoaded', () => {
  const layoutToggle = document.getElementById('layoutToggle');
  const container = document.querySelector('.container') || document.body;

  // restore layout preference
  const pref = localStorage.getItem('layoutPref') || 'classic';
  setLayout(pref);

  if (layoutToggle) {
    layoutToggle.addEventListener('click', () => {
      const current = container.classList.contains('day-view') ? 'day' : 'classic';
      const next = current === 'day' ? 'classic' : 'day';
      setLayout(next);
      localStorage.setItem('layoutPref', next === 'day' ? 'day' : 'classic');
    });
  }

  function setLayout(mode) {
    if (mode === 'day') {
      container.classList.add('day-view');
      if (layoutToggle) layoutToggle.textContent = 'Classic View';
    } else {
      container.classList.remove('day-view');
      if (layoutToggle) layoutToggle.textContent = 'Day View';
    }
  }

  // Today's panels population
  function isDueToday(item) {
    if (!item) return false;
    const candidates = [item.Deadline, item.deadline, item.due, item.date, item.Due];
    for (const c of candidates) {
      if (!c) continue;
      const parsed = new Date(c);
      if (isNaN(parsed)) continue;
      const today = new Date();
      if (parsed.getFullYear() === today.getFullYear() && parsed.getMonth() === today.getMonth() && parsed.getDate() === today.getDate()) {
        return true;
      }
    }
    // fallback: if item has a flag
    if (item.isToday) return true;
    return false;
  }

  function renderTodayList(type, containerId) {
    const out = document.getElementById(containerId);
    if (!out) return;
    out.innerHTML = '';
    const mgr = window.notesManager;
    if (!mgr || !mgr[type]) return;

    const collections = mgr[type];
    // find collections with items due today
    const todayMatches = [];
    collections.forEach(col => {
      const items = Array.isArray(col.Items) ? col.Items : [];
      const dueCount = items.filter(isDueToday).length;
      if (dueCount > 0) todayMatches.push({ col, dueCount });
    });

    const list = (todayMatches.length ? todayMatches.map(m => ({ col: m.col, count: m.dueCount })) : collections.slice(0, 6).map(c => ({ col: c, count: c.Items ? c.Items.length : 0 }))).slice(0,6);

    if (list.length === 0) {
      out.innerHTML = '<div class="muted">No items for today</div>';
      return;
    }

    list.forEach(entry => {
      const node = document.createElement('div');
      node.className = 'today-item';
      node.innerHTML = `<div class="today-item-title">${(entry.col.Title||entry.col.Title===0)?entry.col.Title:'Untitled'}</div><div class="today-item-count">${entry.count}</div>`;
      node.addEventListener('click', () => {
        // scroll to the full card in the main grid
        const selector = `#${type}Grid [data-id="${entry.col.id}"]`;
        const target = document.querySelector(selector);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      out.appendChild(node);
    });
  }

  function populateTodayPanels() {
    renderTodayList('tasks', 'todayTasksGrid');
    renderTodayList('goals', 'todayGoalsGrid');
    renderTodayList('habits', 'todayHabitsGrid');
  }

  // Try to populate periodically until notesManager is ready
  let attempts = 0;
  const maxAttempts = 10;
  const tryPopulate = () => {
    if (window.notesManager) {
      populateTodayPanels();
      // also refresh when the main grids change (simple polling)
      setInterval(populateTodayPanels, 2500);
    } else if (++attempts < maxAttempts) {
      setTimeout(tryPopulate, 300);
    }
  };

  tryPopulate();
});
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Quick Add Menu
    const quickAddBtn = document.getElementById('quickAddBtn');
    const quickAddMenu = document.getElementById('quickAddMenu');
    let isMenuOpen = false;

    // Toggle Quick Add Menu
    quickAddBtn.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        quickAddMenu.classList.toggle('show', isMenuOpen);
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!quickAddBtn.contains(e.target) && !quickAddMenu.contains(e.target)) {
            isMenuOpen = false;
            quickAddMenu.classList.remove('show');
        }
    });

    // Quick Add Menu Items
    quickAddMenu.addEventListener('click', (e) => {
        const menuItem = e.target.closest('.menu-item');
        if (!menuItem) return;

        const type = menuItem.dataset.type;
        switch (type) {
            case 'task':
                // Call your existing addTask function
                break;
            case 'goal':
                // Call your existing addGoal function
                break;
            case 'habit':
                // Call your existing addHabit function
                break;
        }
        
        isMenuOpen = false;
        quickAddMenu.classList.remove('show');
    });

    // Update Daily Stats
    function updateDailyStats() {
        const todayTasks = document.getElementById('todayTasks');
        const activeGoals = document.getElementById('activeGoals');
        const habitStreak = document.getElementById('habitStreak');

        // Get the counts from your database/storage
        // These are placeholder values - replace with actual data
        todayTasks.textContent = getTodayTasksCount();
        activeGoals.textContent = getActiveGoalsCount();
        habitStreak.textContent = getCurrentStreak();
    }

    // Placeholder functions - replace these with your actual data fetching logic
    function getTodayTasksCount() {
        // Get tasks due today from your storage
        return localStorage.getItem('todayTasks') || 0;
    }

    function getActiveGoalsCount() {
        // Get active goals from your storage
        return localStorage.getItem('activeGoals') || 0;
    }

    function getCurrentStreak() {
        // Get current streak from your storage
        return localStorage.getItem('currentStreak') || 0;
    }

    // Initial update
    updateDailyStats();

    // Update stats periodically
    setInterval(updateDailyStats, 60000); // Update every minute
});