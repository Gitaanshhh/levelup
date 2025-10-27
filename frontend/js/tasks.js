/**
 * Tasks Page - Full CRUD functionality for task collections
 */

class TasksPageManager {
    constructor() {
        this.tasksGrid = document.getElementById('tasksGrid');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        
        if (!this.tasksGrid || !this.addTaskBtn) {
            console.error('Required elements not found');
            return;
        }
        
        this.init();
    }

    init() {
        // Setup add button
        this.addTaskBtn.addEventListener('click', () => this.createTaskCollection());
        
        // Load tasks from backend
        this.loadTasks();
        
        // Listen for data updates
        window.addEventListener('dataUpdated', () => this.loadTasks());
    }

    async loadTasks() {
        try {
            const response = await window.api.getTasks();
            const tasks = response.tasks || [];
            this.renderTasks(tasks);
        } catch (error) {
            console.error('Failed to load tasks:', error);
            this.tasksGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--muted);">Failed to load tasks. Make sure backend is running.</div>';
        }
    }

    async createTaskCollection() {
        try {
            const newCollection = {
                Title: '',
                Category: 'daily',
                Items: []
            };
            
            await window.api.createTask(newCollection);
            await this.loadTasks();
            
            // Focus on the new title input
            setTimeout(() => {
                const inputs = document.querySelectorAll('.note-title-input');
                if (inputs.length > 0) {
                    inputs[inputs.length - 1].focus();
                }
            }, 100);
        } catch (error) {
            console.error('Failed to create task collection:', error);
            alert('Failed to create task collection. Make sure backend is running.');
        }
    }

    renderTasks(tasks) {
        this.tasksGrid.innerHTML = '';
        
        if (tasks.length === 0) {
            this.tasksGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--muted);">No tasks yet. Click "+ Add Task Collection" to get started.</div>';
            return;
        }
        
        tasks.forEach(taskCollection => {
            const card = this.createTaskCard(taskCollection);
            this.tasksGrid.appendChild(card);
        });
    }

    createTaskCard(taskCollection) {
        const card = document.createElement('div');
        card.className = 'note-card';
        card.setAttribute('data-id', taskCollection.id);
        
        card.innerHTML = `
            <div class="note-header">
                <input type="text" class="note-title-input" placeholder="Task Collection Title..." value="${taskCollection.Title || ''}"/>
                <select class="category-select">
                    <option value="daily" ${taskCollection.Category === 'daily' ? 'selected' : ''}>Daily</option>
                    <option value="weekly" ${taskCollection.Category === 'weekly' ? 'selected' : ''}>Weekly</option>
                    <option value="monthly" ${taskCollection.Category === 'monthly' ? 'selected' : ''}>Monthly</option>
                </select>
            </div>
            <div class="note-items"></div>
            <button class="add-task-btn">+ Add task</button>
            <div class="note-actions">
                <button class="btn-icon btn-delete" title="Delete collection">Delete</button>
            </div>
        `;

        const titleInput = card.querySelector('.note-title-input');
        const categorySelect = card.querySelector('.category-select');
        const itemsContainer = card.querySelector('.note-items');
        const addTaskBtn = card.querySelector('.add-task-btn');
        const deleteBtn = card.querySelector('.btn-delete');

        // Event listeners
        titleInput.addEventListener('input', (e) => {
            this.updateTaskCollection(taskCollection.id, { Title: e.target.value });
        });

        categorySelect.addEventListener('change', (e) => {
            this.updateTaskCollection(taskCollection.id, { Category: e.target.value });
        });

        addTaskBtn.addEventListener('click', () => {
            this.addTaskItem(taskCollection);
        });

        deleteBtn.addEventListener('click', () => {
            if (confirm('Delete this task collection?')) {
                this.deleteTaskCollection(taskCollection.id);
            }
        });

        // Render existing items
        if (taskCollection.Items && taskCollection.Items.length > 0) {
            taskCollection.Items.forEach(item => {
                const itemElement = this.createTaskItem(taskCollection, item);
                itemsContainer.appendChild(itemElement);
            });
        }

        return card;
    }

    createTaskItem(taskCollection, item) {
        const taskDiv = document.createElement('div');
        taskDiv.className = 'task-item';
        
        const deadlineType = taskCollection.Category === 'daily' ? 'time' : 'date';
        const deadlinePlaceholder = taskCollection.Category === 'daily' ? '⏰ Time' : '⏰ Date';
        
        taskDiv.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${item.Completed ? 'checked' : ''}/>
            <div class="task-content">
                <textarea class="task-input ${item.Completed ? 'completed' : ''}" placeholder="Task description..." rows="1">${item.Text || ''}</textarea>
                <div class="task-meta">
                    <input type="${deadlineType}" class="task-deadline" value="${item.Deadline || ''}" title="${deadlinePlaceholder}" placeholder="${deadlinePlaceholder}"/>
                    <input type="number" class="task-priority" min="1" max="10" value="${item.Priority || 5}" title="🎯 Priority (1-10)" placeholder="🎯"/>
                    <input type="number" class="task-frequency" min="1" value="${item.Frequency || 1}" title="🔁 Frequency" placeholder="🔁"/>
                </div>
            </div>
            <button class="task-delete" title="Delete task">×</button>
        `;

        const checkbox = taskDiv.querySelector('.task-checkbox');
        const textarea = taskDiv.querySelector('.task-input');
        const deadlineInput = taskDiv.querySelector('.task-deadline');
        const priorityInput = taskDiv.querySelector('.task-priority');
        const frequencyInput = taskDiv.querySelector('.task-frequency');
        const deleteBtn = taskDiv.querySelector('.task-delete');

        // Auto-resize textarea
        const autoResize = () => {
            textarea.style.height = 'auto';
            textarea.style.height = textarea.scrollHeight + 'px';
        };

        // Event listeners
        checkbox.addEventListener('change', (e) => {
            this.updateTaskItem(taskCollection, item.id, { Completed: e.target.checked });
            textarea.classList.toggle('completed', e.target.checked);
            
            // Award XP when task is completed
            if (e.target.checked && window.xpManager) {
                const priority = item.Priority || 5;
                window.xpManager.awardTaskXP(priority);
            }
        });

        textarea.addEventListener('input', (e) => {
            autoResize();
            this.updateTaskItem(taskCollection, item.id, { Text: e.target.value });
        });
        textarea.addEventListener('focus', autoResize);
        autoResize();

        deadlineInput.addEventListener('change', (e) => {
            this.updateTaskItem(taskCollection, item.id, { Deadline: e.target.value });
        });

        priorityInput.addEventListener('change', (e) => {
            this.updateTaskItem(taskCollection, item.id, { Priority: parseInt(e.target.value) || 5 });
        });

        frequencyInput.addEventListener('change', (e) => {
            this.updateTaskItem(taskCollection, item.id, { Frequency: parseInt(e.target.value) || 1 });
        });

        deleteBtn.addEventListener('click', () => {
            this.deleteTaskItem(taskCollection, item.id);
        });

        return taskDiv;
    }

    async updateTaskCollection(id, updates) {
        try {
            const response = await window.api.getTasks();
            const collection = response.tasks.find(t => t.id === id);
            
            if (collection) {
                Object.assign(collection, updates);
                await window.api.updateTask(id, collection);
                
                // Only re-render if category changed
                if (updates.Category) {
                    await this.loadTasks();
                }
            }
        } catch (error) {
            console.error('Failed to update task collection:', error);
        }
    }

    async addTaskItem(taskCollection) {
        try {
            const newItem = {
                id: Date.now(),
                Text: '',
                Completed: false,
                Deadline: null,
                Priority: 5,
                Frequency: 1
            };
            
            if (!taskCollection.Items) {
                taskCollection.Items = [];
            }
            taskCollection.Items.push(newItem);
            
            await window.api.updateTask(taskCollection.id, taskCollection);
            await this.loadTasks();
            
            // Focus on the new task input
            setTimeout(() => {
                const card = document.querySelector(`[data-id="${taskCollection.id}"]`);
                if (card) {
                    const inputs = card.querySelectorAll('.task-input');
                    if (inputs.length > 0) {
                        inputs[inputs.length - 1].focus();
                    }
                }
            }, 100);
        } catch (error) {
            console.error('Failed to add task item:', error);
        }
    }

    async updateTaskItem(taskCollection, itemId, updates) {
        try {
            const item = taskCollection.Items.find(i => i.id === itemId);
            if (item) {
                Object.assign(item, updates);
                
                // Debounce the update
                clearTimeout(this.updateTimeout);
                this.updateTimeout = setTimeout(async () => {
                    await window.api.updateTask(taskCollection.id, taskCollection);
                }, 500);
            }
        } catch (error) {
            console.error('Failed to update task item:', error);
        }
    }

    async deleteTaskItem(taskCollection, itemId) {
        try {
            taskCollection.Items = taskCollection.Items.filter(i => i.id !== itemId);
            await window.api.updateTask(taskCollection.id, taskCollection);
            await this.loadTasks();
        } catch (error) {
            console.error('Failed to delete task item:', error);
        }
    }

    async deleteTaskCollection(id) {
        try {
            await window.api.deleteTask(id);
            await this.loadTasks();
        } catch (error) {
            console.error('Failed to delete task collection:', error);
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TasksPageManager();
});
