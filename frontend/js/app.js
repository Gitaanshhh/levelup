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
      title: '',
      category: 'daily',
      items: []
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
      if (updates.category) this.renderTasks();
    }
  }

  addTask(tasksId) {
    const tasks = this.tasks.find(n => n.id === tasksId);
    if (tasks) {
      tasks.items.push({
        id: Date.now(),
        text: '',
        completed: false,
        deadline: null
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
      const item = tasks.items.find(i => i.id === itemId);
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
      tasks.items = tasks.items.filter(i => i.id !== itemId);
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
