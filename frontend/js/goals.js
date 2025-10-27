/**
 * Goals Page - Card-based goal tracking with progress visualization
 */

class GoalsPageManager {
    constructor() {
        this.goalsGrid = document.getElementById('goalsGrid');
        this.completedGoals = document.getElementById('completedGoals');
        this.addGoalBtn = document.getElementById('addGoalBtn');
        this.categoryFilters = document.getElementById('categoryFilters');
        this.activeFilter = 'all';
        
        if (!this.goalsGrid || !this.addGoalBtn) {
            console.error('Required elements not found');
            return;
        }
        
        this.init();
    }

    init() {
        this.addGoalBtn.addEventListener('click', () => this.createGoal());
        this.setupCategoryFilters();
        this.loadGoals();
        window.addEventListener('dataUpdated', () => this.loadGoals());
    }

    setupCategoryFilters() {
        if (!this.categoryFilters) return;
        
        this.categoryFilters.addEventListener('click', (e) => {
            if (e.target.classList.contains('category-btn')) {
                document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                this.activeFilter = e.target.dataset.category;
                this.loadGoals();
            }
        });
    }

    async loadGoals() {
        try {
            const response = await window.api.getGoals();
            const goals = response.goals || [];
            this.renderGoals(goals);
        } catch (error) {
            console.error('Failed to load goals:', error);
            this.goalsGrid.innerHTML = '<div class="empty-state">Failed to load goals. Make sure backend is running.</div>';
        }
    }

    async createGoal() {
        try {
            const newGoal = {
                Title: 'New Goal',
                Category: 'personal',
                Progress: 0,
                Items: [
                    { Text: '', Completed: false, Priority: 5 }
                ]
            };
            
            await window.api.createGoal(newGoal);
            await this.loadGoals();
        } catch (error) {
            console.error('Failed to create goal:', error);
            alert('Failed to create goal. Make sure backend is running.');
        }
    }

    renderGoals(goals) {
        const activeGoals = goals.filter(g => this.calculateProgress(g) < 100);
        const completedGoalsList = goals.filter(g => this.calculateProgress(g) === 100);
        
        // Filter active goals
        const filteredGoals = this.activeFilter === 'all' 
            ? activeGoals 
            : activeGoals.filter(g => g.Category === this.activeFilter);
        
        // Render active goals
        this.goalsGrid.innerHTML = '';
        if (filteredGoals.length === 0) {
            this.goalsGrid.innerHTML = '<div class="empty-state">No active goals. Click "+" to add one!</div>';
        } else {
            filteredGoals.forEach(goal => {
                const card = this.createGoalCard(goal);
                this.goalsGrid.appendChild(card);
            });
        }
        
        // Render completed goals
        if (this.completedGoals) {
            this.completedGoals.innerHTML = '';
            if (completedGoalsList.length === 0) {
                this.completedGoals.innerHTML = '<div class="empty-state-small">No completed goals yet</div>';
            } else {
                completedGoalsList.slice(0, 3).forEach(goal => {
                    const item = this.createCompletedGoalItem(goal);
                    this.completedGoals.appendChild(item);
                });
            }
        }
    }

    calculateProgress(goal) {
        if (!goal.Items || goal.Items.length === 0) return 0;
        const completed = goal.Items.filter(item => item.Completed).length;
        return Math.round((completed / goal.Items.length) * 100);
    }

    getCategoryColor(category) {
        const colors = {
            personal: '#E8B86D',
            professional: '#9B8DC7',
            health: '#7CA982',
            learning: '#6B9AC4'
        };
        return colors[category] || '#E8B86D';
    }

    createGoalCard(goal) {
        const card = document.createElement('div');
        const progress = this.calculateProgress(goal);
        const color = this.getCategoryColor(goal.Category);
        
        card.className = 'goal-card';
        card.style.borderLeftColor = color;
        card.setAttribute('data-id', goal.id);
        
        const itemsHtml = (goal.Items || []).map((item, idx) => `
            <div class="goal-item">
                <input type="checkbox" class="goal-checkbox" data-index="${idx}" ${item.Completed ? 'checked' : ''}/>
                <input type="text" class="goal-text" data-index="${idx}" value="${item.Text || ''}" placeholder="Goal task..."/>
                <input type="date" class="goal-deadline" data-index="${idx}" value="${item.Deadline || ''}" title="Deadline"/>
                <button class="item-delete-btn" data-index="${idx}">×</button>
            </div>
        `).join('');
        
        card.innerHTML = `
            <div class="goal-header">
                <input type="text" class="goal-title-input" value="${goal.Title || 'Untitled Goal'}" placeholder="Goal Title"/>
                <button class="card-delete-btn" title="Delete Goal">×</button>
            </div>
            <div class="goal-category-section">
                <select class="goal-category-select">
                    <option value="personal" ${goal.Category === 'personal' ? 'selected' : ''}>Personal</option>
                    <option value="professional" ${goal.Category === 'professional' ? 'selected' : ''}>Professional</option>
                    <option value="health" ${goal.Category === 'health' ? 'selected' : ''}>Health</option>
                    <option value="learning" ${goal.Category === 'learning' ? 'selected' : ''}>Learning</option>
                </select>
            </div>
            <div class="goal-progress-section">
                <span class="progress-label">Progress: ${progress}%</span>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%; background: ${color};"></div>
                </div>
            </div>
            <div class="goal-items-list">
                ${itemsHtml}
            </div>
            <button class="add-goal-item-btn">+ Add task</button>
        `;

        this.attachGoalCardListeners(card, goal);
        return card;
    }

    attachGoalCardListeners(card, goal) {
        const titleInput = card.querySelector('.goal-title-input');
        const categorySelect = card.querySelector('.goal-category-select');
        const checkboxes = card.querySelectorAll('.goal-checkbox');
        const textInputs = card.querySelectorAll('.goal-text');
        const deadlineInputs = card.querySelectorAll('.goal-deadline');
        const deleteItemBtns = card.querySelectorAll('.item-delete-btn');
        const addItemBtn = card.querySelector('.add-goal-item-btn');
        const cardDeleteBtn = card.querySelector('.card-delete-btn');

        titleInput.addEventListener('input', (e) => {
            this.updateGoal(goal.id, { Title: e.target.value });
        });

        categorySelect.addEventListener('change', (e) => {
            this.updateGoal(goal.id, { Category: e.target.value });
        });

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                goal.Items[index].Completed = e.target.checked;
                
                // Award XP when goal item is completed
                if (e.target.checked && window.xpManager) {
                    const progress = this.calculateProgress(goal);
                    window.xpManager.awardGoalXP(progress);
                }
                
                this.updateGoal(goal.id, { Items: goal.Items });
            });
        });

        textInputs.forEach(input => {
            let timeout;
            input.addEventListener('input', (e) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    const index = parseInt(e.target.dataset.index);
                    goal.Items[index].Text = e.target.value;
                    this.updateGoal(goal.id, { Items: goal.Items });
                }, 500);
            });
        });

        deadlineInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                goal.Items[index].Deadline = e.target.value;
                this.updateGoal(goal.id, { Items: goal.Items });
            });
        });

        deleteItemBtns.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                e.stopPropagation();
                const index = parseInt(e.target.dataset.index);
                if (goal.Items && goal.Items.length > index) {
                    goal.Items.splice(index, 1);
                    await this.updateGoal(goal.id, { Items: goal.Items });
                    // Reload goals to update indices
                    await this.loadGoals();
                }
            });
        });

        addItemBtn.addEventListener('click', () => {
            goal.Items.push({ Text: '', Completed: false, Deadline: '', Priority: 5 });
            this.updateGoal(goal.id, { Items: goal.Items });
        });

        cardDeleteBtn.addEventListener('click', () => {
            if (confirm('Delete this goal?')) {
                this.deleteGoal(goal.id);
            }
        });
    }

    createCompletedGoalItem(goal) {
        const item = document.createElement('div');
        item.className = 'completed-goal-item';
        
        item.innerHTML = `
            <div class="completed-info">
                <span class="completed-title">${goal.Title}</span>
                <span class="completed-xp">+${goal.Items ? goal.Items.length * 100 : 100} XP</span>
            </div>
        `;
        
        return item;
    }

    async updateGoal(id, updates) {
        try {
            await window.api.updateGoal(id, updates);
            await this.loadGoals();
        } catch (error) {
            console.error('Failed to update goal:', error);
        }
    }

    async deleteGoal(id) {
        try {
            await window.api.deleteGoal(id);
            await this.loadGoals();
        } catch (error) {
            console.error('Failed to delete goal:', error);
        }
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    new GoalsPageManager();
});
