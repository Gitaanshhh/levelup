const API_BASE_URL = 'http://127.0.0.1:8000';

class NotesManager {
  constructor() {
    this.tasks = [];
    this.notesGrid = document.getElementById('notesGrid');
    this.addNoteBtn = document.getElementById('addNoteBtn');
    this.init();
  }

  async init() {
    this.addNoteBtn.addEventListener('click', () => this.createTasks());
    await this.loadTasks();
    this.renderTasks();
  }

  async api(endpoint, method = 'GET', body = null) {
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) options.body = JSON.stringify(body);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return method === 'DELETE' ? null : await response.json();
  }

  async loadTasks() {
    try {
      const data = await this.api('/');
      this.tasks = data.tasks || [];
    } catch (error) {
      console.error('Load error:', error);
      this.tasks = [];
    }
  }

  async createTasks() {
    try {
      await this.api('/', 'POST', { title: '', category: 'daily', items: [] });
      await this.loadTasks();
      this.renderTasks();
      if (this.tasks.length > 0) {
        setTimeout(() => {
          const input = document.querySelector(`[data-id="${this.tasks[this.tasks.length - 1].id}"] .note-title-input`);
          if (input) input.focus();
        }, 100);
      }
    } catch (error) {
      console.error('Create error:', error);
      alert('Failed to create note. Make sure backend is running at ' + API_BASE_URL);
    }
  }

  async updateTasks(id, updates) {
    const tasks = this.tasks.find(n => n.id === id);
    if (tasks) {
      Object.assign(tasks, updates);
      try {
        await this.api(`/${id}`, 'PUT', tasks);
        if (updates.category) this.renderTasks();
      } catch (error) {
        console.error('Update error:', error);
      }
    }
  }

  async addTask(tasksId) {
    const tasks = this.tasks.find(n => n.id === tasksId);
    if (tasks) {
      tasks.items.push({ id: Date.now(), text: '', completed: false, deadline: null });
      try {
        await this.api(`/${tasksId}`, 'PUT', tasks);
        this.renderTasks();
        setTimeout(() => {
          const input = document.querySelector(`[data-id="${tasks.id}"] .task-item:last-child .task-input`);
          if (input) input.focus();
        }, 100);
      } catch (error) {
        console.error('Add task error:', error);
      }
    }
  }

  async updateTask(tasksId, itemId, updates) {
    const tasks = this.tasks.find(n => n.id === tasksId);
    if (tasks) {
      const item = tasks.items.find(i => i.id === itemId);
      if (item) {
        Object.assign(item, updates);
        clearTimeout(this.updateTimeout);
        this.updateTimeout = setTimeout(async () => {
          try {
            await this.api(`/${tasksId}`, 'PUT', tasks);
          } catch (error) {
            console.error('Update task error:', error);
          }
        }, 500);
      }
    }
  }

  async deleteTask(tasksId, itemId) {
    const tasks = this.tasks.find(n => n.id === tasksId);
    if (tasks) {
      tasks.items = tasks.items.filter(i => i.id !== itemId);
      try {
        await this.api(`/${tasksId}`, 'PUT', tasks);
        this.renderTasks();
      } catch (error) {
        console.error('Delete task error:', error);
      }
    }
  }

  async deleteTasks(id) {
    try {
      await this.api(`/${id}`, 'DELETE');
      await this.loadTasks();
      this.renderTasks();
    } catch (error) {
      console.error('Delete error:', error);
    }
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
        <input type="text" class="note-title-input" placeholder="Title..." value="${tasks.title || ''}"/>
        <select class="category-select">
          <option value="daily" ${tasks.category === 'daily' ? 'selected' : ''}>Daily</option>
          <option value="weekly" ${tasks.category === 'weekly' ? 'selected' : ''}>Weekly</option>
          <option value="monthly" ${tasks.category === 'monthly' ? 'selected' : ''}>Monthly</option>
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

    titleInput.addEventListener('input', e => this.updateTasks(tasks.id, { title: e.target.value }));
    categorySelect.addEventListener('change', e => this.updateTasks(tasks.id, { category: e.target.value }));
    card.querySelector('.add-task-btn').addEventListener('click', () => this.addTask(tasks.id));
    card.querySelector('.btn-delete').addEventListener('click', () => confirm('Delete this note?') && this.deleteTasks(tasks.id));

    tasks.items.forEach(item => itemsContainer.appendChild(this.createTaskElement(tasks.id, tasks.category, item)));
    return card;
  }

  createTaskElement(tasksId, category, item) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-item';
    const deadlineType = category === 'daily' ? 'time' : 'date';
    const deadlinePlaceholder = category === 'daily' ? 'Time' : 'Date';
    
    taskDiv.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${item.completed ? 'checked' : ''}/>
      <div class="task-content">
        <textarea class="task-input ${item.completed ? 'completed' : ''}" placeholder="Task..." rows="1">${item.text || ''}</textarea>
        <input type="${deadlineType}" class="task-deadline" placeholder="${deadlinePlaceholder}" value="${item.deadline || ''}"/>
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
      this.updateTask(tasksId, item.id, { completed: e.target.checked });
      textarea.classList.toggle('completed', e.target.checked);
    });
    textarea.addEventListener('input', e => {
      autoResize();
      this.updateTask(tasksId, item.id, { text: e.target.value });
    });
    textarea.addEventListener('focus', autoResize);
    autoResize();
    deadlineInput.addEventListener('change', e => this.updateTask(tasksId, item.id, { deadline: e.target.value }));
    taskDiv.querySelector('.task-delete').addEventListener('click', () => this.deleteTask(tasksId, item.id));

    return taskDiv;
  }
}

document.addEventListener('DOMContentLoaded', () => new NotesManager());
