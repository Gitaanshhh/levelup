const API_BASE_URL = 'http://127.0.0.1:8000';

class NotesManager {
  constructor() {
    this.tasks = [];
    this.goals = [];
    this.habits = [];
    this.currentType = 'tasks';
    
    // Get DOM elements
    this.tasksGrid = document.getElementById('tasksGrid');
    this.goalsGrid = document.getElementById('goalsGrid');
    this.habitsGrid = document.getElementById('habitsGrid');
    
    this.addTaskBtn = document.getElementById('addTaskBtn');
    this.addGoalBtn = document.getElementById('addGoalBtn');
    this.addHabitBtn = document.getElementById('addHabitBtn');
    
    this.tabBtns = document.querySelectorAll('.tab-btn');
    this.tabContents = document.querySelectorAll('.tab-content');
    
    this.init();
  }

  async init() {
    // Setup tab switching
    this.tabBtns.forEach(btn => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });
    
    // Setup add buttons
    this.addTaskBtn.addEventListener('click', () => this.createItem('tasks'));
    this.addGoalBtn.addEventListener('click', () => this.createItem('goals'));
    this.addHabitBtn.addEventListener('click', () => this.createItem('habits'));
    
    // Load all data
    await this.loadAllData();
    this.renderCurrent();
  }

  switchTab(type) {
    this.currentType = type;
    
    // Update tab buttons
    this.tabBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === type);
    });
    
    // Update tab contents
    this.tabContents.forEach(content => {
      content.classList.toggle('active', content.id === `${type}-section`);
    });
    
    this.renderCurrent();
  }

  async loadAllData() {
    await Promise.all([
      this.loadData('tasks'),
      this.loadData('goals'),
      this.loadData('habits')
    ]);
  }

  async loadData(type) {
    try {
      const data = await this.api(`/${type}/`);
      this[type] = data[type] || [];
    } catch (error) {
      console.error(`Load ${type} error:`, error);
      this[type] = [];
    }
  }

  renderCurrent() {
    this.render(this.currentType);
  }

  render(type) {
    const grid = this[`${type}Grid`];
    const items = this[type];
    
    grid.innerHTML = '';
    if (items.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-dim);">No ${type} yet. Click "Add ${type.charAt(0).toUpperCase() + type.slice(1, -1)}" to get started.</div>`;
      return;
    }
    items.forEach(item => grid.appendChild(this.createElement(type, item)));
  }

  async api(endpoint, method = 'GET', body = null) {
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) options.body = JSON.stringify(body);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return method === 'DELETE' ? null : await response.json();
  }

  async createItem(type) {
    try {
      const newItem = this.getDefaultItem(type);
      await this.api(`/${type}/`, 'POST', newItem);
      await this.loadData(type);
      this.render(type);
      
      const items = this[type];
      if (items.length > 0) {
        setTimeout(() => {
          const input = document.querySelector(`[data-id="${items[items.length - 1].id}"] .note-title-input`);
          if (input) input.focus();
        }, 100);
      }
    } catch (error) {
      console.error(`Create ${type} error:`, error);
      alert(`Failed to create ${type}. Make sure backend is running at ${API_BASE_URL}`);
    }
  }

  getDefaultItem(type) {
    const defaults = {
      tasks: { Title: '', Category: 'daily', Items: [] },
      goals: { Title: '', Category: 'personal', Items: [] },
      habits: { Title: '', Category: 'good', Items: [] }
    };
    return defaults[type];
  }

  async updateCollection(type, id, updates) {
    const collection = this[type].find(n => n.id === id);
    if (collection) {
      Object.assign(collection, updates);
      try {
        await this.api(`/${type}/${id}`, 'PUT', collection);
        if (updates.Category) this.render(type);
      } catch (error) {
        console.error(`Update ${type} error:`, error);
      }
    }
  }

  async addSubItem(type, collectionId) {
    const collection = this[type].find(n => n.id === collectionId);
    if (collection) {
      const newSubItem = this.getDefaultSubItem(type);
      collection.Items.push(newSubItem);
      try {
        await this.api(`/${type}/${collectionId}`, 'PUT', collection);
        this.render(type);
        setTimeout(() => {
          const input = document.querySelector(`[data-id="${collection.id}"] .task-item:last-child .task-input`);
          if (input) input.focus();
        }, 100);
      } catch (error) {
        console.error(`Add ${type} sub-item error:`, error);
      }
    }
  }

  getDefaultSubItem(type) {
    const base = { id: Date.now(), Text: '', Completed: false, Priority: 5 };
    const specific = {
      tasks: { Deadline: null, Frequency: 1 },
      goals: { Deadline: null, Progress: 0 },
      habits: { Date: new Date().toISOString().split('T')[0], CurrentStreak: 0, BestStreak: 0, Category: 'daily', Frequency: 1 }
    };
    return { ...base, ...specific[type] };
  }

  async updateSubItem(type, collectionId, itemId, updates) {
    const collection = this[type].find(n => n.id === collectionId);
    if (collection) {
      const item = collection.Items.find(i => i.id === itemId);
      if (item) {
        Object.assign(item, updates);
        clearTimeout(this.updateTimeout);
        this.updateTimeout = setTimeout(async () => {
          try {
            await this.api(`/${type}/${collectionId}`, 'PUT', collection);
          } catch (error) {
            console.error(`Update ${type} sub-item error:`, error);
          }
        }, 500);
      }
    }
  }

  async deleteSubItem(type, collectionId, itemId) {
    const collection = this[type].find(n => n.id === collectionId);
    if (collection) {
      collection.Items = collection.Items.filter(i => i.id !== itemId);
      try {
        await this.api(`/${type}/${collectionId}`, 'PUT', collection);
        this.render(type);
      } catch (error) {
        console.error(`Delete ${type} sub-item error:`, error);
      }
    }
  }

  async deleteCollection(type, id) {
    try {
      await this.api(`/${type}/${id}`, 'DELETE');
      await this.loadData(type);
      this.render(type);
    } catch (error) {
      console.error(`Delete ${type} error:`, error);
    }
  }

  createElement(type, collection) {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.setAttribute('data-id', collection.id);
    
    const categoryOptions = this.getCategoryOptions(type, collection.Category);
    
    card.innerHTML = `
      <div class="note-header">
        <input type="text" class="note-title-input" placeholder="Title..." value="${collection.Title || ''}"/>
        <select class="category-select">
          ${categoryOptions}
        </select>
      </div>
      <div class="note-items"></div>
      <button class="add-task-btn">+ Add ${type === 'tasks' ? 'task' : type === 'goals' ? 'goal' : 'habit'}</button>
      <div class="note-actions">
        <button class="btn-icon btn-delete" title="Delete">Delete</button>
      </div>
    `;

    const titleInput = card.querySelector('.note-title-input');
    const categorySelect = card.querySelector('.category-select');
    const itemsContainer = card.querySelector('.note-items');

    titleInput.addEventListener('input', e => this.updateCollection(type, collection.id, { Title: e.target.value }));
    categorySelect.addEventListener('change', e => this.updateCollection(type, collection.id, { Category: e.target.value }));
    card.querySelector('.add-task-btn').addEventListener('click', () => this.addSubItem(type, collection.id));
    card.querySelector('.btn-delete').addEventListener('click', () => confirm('Delete this?') && this.deleteCollection(type, collection.id));

    collection.Items.forEach(item => itemsContainer.appendChild(this.createSubElement(type, collection.id, collection.Category, item)));
    return card;
  }

  getCategoryOptions(type, selected) {
    const categories = {
      tasks: ['daily', 'weekly', 'monthly'],
      goals: ['personal', 'professional', 'health', 'learning'],
      habits: ['good', 'bad']
    };
    return categories[type].map(cat => 
      `<option value="${cat}" ${selected === cat ? 'selected' : ''}>${cat.charAt(0).toUpperCase() + cat.slice(1)}</option>`
    ).join('');
  }

  createSubElement(type, collectionId, category, item) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-item';
    
    let additionalFields = '';
    
    if (type === 'tasks') {
      const deadlineType = category === 'daily' ? 'time' : 'date';
      additionalFields = `
        <input type="${deadlineType}" class="task-deadline" value="${item.Deadline || ''}" title="⏰ Deadline" placeholder="⏰"/>
        <input type="number" class="task-priority" min="1" max="10" value="${item.Priority || 5}" title="🎯 Priority (1-10)" placeholder="🎯"/>
        <input type="number" class="task-frequency" min="1" value="${item.Frequency || 1}" title="🔁 Frequency (times per ${category})" placeholder="🔁"/>
      `;
    } else if (type === 'goals') {
      additionalFields = `
        <input type="date" class="task-deadline" value="${item.Deadline || ''}" title="⏰ Target Date" placeholder="⏰"/>
        <input type="number" class="task-priority" min="1" max="10" value="${item.Priority || 5}" title="🎯 Priority (1-10)" placeholder="🎯"/>
        <input type="number" class="task-progress" min="0" max="100" value="${item.Progress || 0}" title="📊 Progress %" placeholder="📊"/>
      `;
    } else if (type === 'habits') {
      additionalFields = `
        <input type="date" class="task-deadline" value="${item.Date || ''}" title="⏰ Date" placeholder="⏰"/>
        <input type="number" class="task-priority" min="1" max="10" value="${item.Priority || 5}" title="🎯 Priority (1-10)" placeholder="🎯"/>
        <input type="number" class="task-frequency" min="1" value="${item.Frequency || 1}" title="🔁 Frequency (times per ${item.Category || 'day'})" placeholder="🔁"/>
        <span class="streak-display">🔥 ${item.CurrentStreak || 0}/${item.BestStreak || 0}</span>
      `;
    }
    
    taskDiv.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${item.Completed ? 'checked' : ''}/>
      <div class="task-content">
        <textarea class="task-input ${item.Completed ? 'completed' : ''}" placeholder="${type === 'tasks' ? 'Task' : type === 'goals' ? 'Goal' : 'Habit'}..." rows="1">${item.Text || ''}</textarea>
        <div class="task-meta">
          ${additionalFields}
        </div>
      </div>
      <button class="task-delete" title="Delete">×</button>
    `;

    const checkbox = taskDiv.querySelector('.task-checkbox');
    const textarea = taskDiv.querySelector('.task-input');
    const deadlineInput = taskDiv.querySelector('.task-deadline');
    const priorityInput = taskDiv.querySelector('.task-priority');
    const frequencyInput = taskDiv.querySelector('.task-frequency');
    const progressInput = taskDiv.querySelector('.task-progress');
    
    const autoResize = () => {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    };

    checkbox.addEventListener('change', e => {
      this.updateSubItem(type, collectionId, item.id, { Completed: e.target.checked });
      textarea.classList.toggle('completed', e.target.checked);
    });
    
    textarea.addEventListener('input', e => {
      autoResize();
      this.updateSubItem(type, collectionId, item.id, { Text: e.target.value });
    });
    textarea.addEventListener('focus', autoResize);
    autoResize();
    
    if (deadlineInput) {
      const fieldName = type === 'habits' ? 'Date' : 'Deadline';
      deadlineInput.addEventListener('change', e => this.updateSubItem(type, collectionId, item.id, { [fieldName]: e.target.value }));
    }
    
    if (priorityInput) {
      priorityInput.addEventListener('change', e => this.updateSubItem(type, collectionId, item.id, { Priority: parseInt(e.target.value) || 5 }));
    }
    
    if (frequencyInput) {
      frequencyInput.addEventListener('change', e => this.updateSubItem(type, collectionId, item.id, { Frequency: parseInt(e.target.value) || 1 }));
    }
    
    if (progressInput) {
      progressInput.addEventListener('change', e => this.updateSubItem(type, collectionId, item.id, { Progress: parseInt(e.target.value) || 0 }));
    }
    
    taskDiv.querySelector('.task-delete').addEventListener('click', () => this.deleteSubItem(type, collectionId, item.id));

    return taskDiv;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // expose the manager globally so alternate UI scripts can read the data
  window.notesManager = new NotesManager();
});
