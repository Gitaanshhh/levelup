// --- Tab Navigation Logic ---
document.addEventListener('DOMContentLoaded', function () {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      document.getElementById(tabId + '-section').classList.add('active');
      // If profile tab, render analytics
      if (tabId === 'profile') renderProfileAnalytics();
    });
  });
});

// --- Profile Analytics Rendering ---
function renderProfileAnalytics() {
  const el = document.getElementById('profileAnalytics');
  if (!el) return;
  // Mock user analytics data
  const userAnalytics = {
    streak: 12,
    totalActivities: 134,
    topActivities: [
      { name: 'Morning Run', count: 32 },
      { name: 'Read Book', count: 28 },
      { name: 'Meditation', count: 21 }
    ],
    activityHistory: [
      { date: '2025-10-20', count: 5 },
      { date: '2025-10-21', count: 6 },
      { date: '2025-10-22', count: 7 },
      { date: '2025-10-23', count: 4 },
      { date: '2025-10-24', count: 8 },
      { date: '2025-10-25', count: 9 }
    ]
  };

  el.innerHTML = `
    <div class="profile-cards">
      <div class="profile-card">
        <h3>Current Streak</h3>
        <div class="profile-streak">🔥 ${userAnalytics.streak} days</div>
      </div>
      <div class="profile-card">
        <h3>Total Activities</h3>
        <div class="profile-total">${userAnalytics.totalActivities}</div>
      </div>
      <div class="profile-card">
        <h3>Top Activities</h3>
        <ul class="profile-top-list">
          ${userAnalytics.topActivities.map(a => `<li>${a.name} <span class="profile-count">(${a.count})</span></li>`).join('')}
        </ul>
      </div>
    </div>
    <div class="profile-history">
      <h3>Recent Activity</h3>
      <div class="profile-history-bar">
        ${userAnalytics.activityHistory.map(h => `<div class="profile-bar-item" title="${h.date}"><div class="profile-bar" style="height:${h.count * 10}px"></div><span>${h.count}</span></div>`).join('')}
      </div>
    </div>
  `;
}

// --- Existing NotesManager code ---
class NotesManager {
  constructor() {
    this.storageKey = 'levelup_tasks';
    this.tasks = this.loadTasks();
    this.notesGrid = document.getElementById('notesGrid');
    this.addNoteBtn = document.getElementById('addNoteBtn');
    this.init();
  }

  init() {
    this.addNoteBtn.addEventListener('click', () => this.createTasks());
    this.renderTasks();
  }

  loadTasks() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  saveTasks() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
  }

  createTasks() {
    const newTasks = {
      id: Date.now(),
      Title: '',
      Category: 'daily',
      Items: []
    };
    this.tasks.push(newTasks);
    this.saveTasks();
    this.renderTasks();
    setTimeout(() => {
      const titleInput = document.querySelector(`[data-id="${newTasks.id}"] .note-title-input`);
      if (titleInput) titleInput.focus();
    }, 100);
  }

  updateTasks(id, updates) {
    const tasks = this.tasks.find(n => n.id === id);
    if (tasks) {
      Object.assign(tasks, updates);
      this.saveTasks();
      if (updates.Category) this.renderTasks();
    }
  }

  addTask(tasksId) {
    const tasks = this.tasks.find(n => n.id === tasksId);
    if (tasks) {
      tasks.Items.push({
        id: Date.now(),
        Text: '',
        Completed: false,
        Deadline: null
      });
      this.saveTasks();
      this.renderTasks();
      setTimeout(() => {
        const newInput = document.querySelector(`[data-id="${tasks.id}"] .task-item:last-child .task-input`);
        if (newInput) newInput.focus();
      }, 100);
    }
  }

  updateTask(tasksId, itemId, updates) {
    const tasks = this.tasks.find(n => n.id === tasksId);
    if (tasks) {
      const item = tasks.Items.find(i => i.id === itemId);
      if (item) {
        Object.assign(item, updates);
        clearTimeout(this.updateTimeout);
        this.updateTimeout = setTimeout(() => this.saveTasks(), 500);
      }
    }
  }

  deleteTask(tasksId, itemId) {
    const tasks = this.tasks.find(n => n.id === tasksId);
    if (tasks) {
      tasks.Items = tasks.Items.filter(i => i.id !== itemId);
      this.saveTasks();
      this.renderTasks();
    }
  }

  deleteTasks(id) {
    this.tasks = this.tasks.filter(n => n.id !== id);
    this.saveTasks();
    this.renderTasks();
  }


  renderTasks() {
    this.notesGrid.innerHTML = '';
    if (this.tasks.length === 0) {
      this.notesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-dim);">No tasks yet. Click "Add Note" to get started.</div>';
      return;
    }
    this.tasks.forEach(tasks => this.notesGrid.appendChild(this.createTasksElement(tasks)));
  }

  createTasksElement(tasks) {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.setAttribute('data-id', tasks.id);
    card.innerHTML = `
      <div class="note-header">
        <input type="text" class="note-title-input" placeholder="Title..." value="${tasks.Title || ''}"/>
        <select class="category-select">
          <option value="daily" ${tasks.Category === 'daily' ? 'selected' : ''}>Daily</option>
          <option value="weekly" ${tasks.Category === 'weekly' ? 'selected' : ''}>Weekly</option>
          <option value="monthly" ${tasks.Category === 'monthly' ? 'selected' : ''}>Monthly</option>
        </select>
      </div>
      <div class="note-items"></div>
      <button class="add-task-btn">+ Add task</button>
      <div class="note-actions">
        <button class="btn-icon btn-delete" title="Delete note">Delete</button>
      </div>
    `;

    const titleInput = card.querySelector('.note-title-input');
    const categorySelect = card.querySelector('.category-select');
    const itemsContainer = card.querySelector('.note-items');

    titleInput.addEventListener('input', e => this.updateTasks(tasks.id, { Title: e.target.value }));
    categorySelect.addEventListener('change', e => this.updateTasks(tasks.id, { Category: e.target.value }));
    card.querySelector('.add-task-btn').addEventListener('click', () => this.addTask(tasks.id));
    card.querySelector('.btn-delete').addEventListener('click', () => confirm('Delete this note?') && this.deleteTasks(tasks.id));

    tasks.Items.forEach(item => itemsContainer.appendChild(this.createTaskElement(tasks.id, tasks.Category, item)));
    return card;
  }

  createTaskElement(tasksId, category, item) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-item';
    const deadlineType = category === 'daily' ? 'time' : 'date';
    const deadlinePlaceholder = category === 'daily' ? 'Time' : 'Date';
    
    taskDiv.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${item.Completed ? 'checked' : ''}/>
      <div class="task-content">
        <textarea class="task-input ${item.Completed ? 'completed' : ''}" placeholder="Task..." rows="1">${item.Text || ''}</textarea>
        <input type="${deadlineType}" class="task-deadline" placeholder="${deadlinePlaceholder}" value="${item.Deadline || ''}"/>
      </div>
      <button class="task-delete" title="Delete task">×</button>
    `;

    const checkbox = taskDiv.querySelector('.task-checkbox');
    const textarea = taskDiv.querySelector('.task-input');
    const deadlineInput = taskDiv.querySelector('.task-deadline');
    
    const autoResize = () => {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    };

    checkbox.addEventListener('change', e => {
      this.updateTask(tasksId, item.id, { Completed: e.target.checked });
      textarea.classList.toggle('completed', e.target.checked);
    });
    textarea.addEventListener('input', e => {
      autoResize();
      this.updateTask(tasksId, item.id, { Text: e.target.value });
    });
    textarea.addEventListener('focus', autoResize);
    autoResize();
    deadlineInput.addEventListener('change', e => this.updateTask(tasksId, item.id, { Deadline: e.target.value }));
    taskDiv.querySelector('.task-delete').addEventListener('click', () => this.deleteTask(tasksId, item.id));

    return taskDiv;
  }
}

document.addEventListener('DOMContentLoaded', () => new NotesManager());
