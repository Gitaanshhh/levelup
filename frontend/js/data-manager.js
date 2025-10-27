/**
 * Data Manager - Handles all data operations and syncs with backend API
 * Requires api.js to be loaded first
 */
class DataManager {
    constructor() {
        this.tasks = [];
        this.goals = [];
        this.habits = [];
        
        // Load data from backend
        this.loadAllData();
    }

    // Load all data from backend
    async loadAllData() {
        try {
            await Promise.all([
                this.loadTasks(),
                this.loadGoals(),
                this.loadHabits()
            ]);
            this.notifyDataChange();
        } catch (error) {
            console.error('Failed to load data:', error);
        }
    }

    // Tasks Management
    async loadTasks() {
        try {
            const response = await window.api.getTasks();
            this.tasks = response.tasks || [];
            return this.tasks;
        } catch (error) {
            console.error('Failed to load tasks:', error);
            this.tasks = [];
            return [];
        }
    }

    async addTask(taskData) {
        try {
            const response = await window.api.createTask(taskData);
            await this.loadTasks();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to add task:', error);
            throw error;
        }
    }

    async updateTask(id, taskData) {
        try {
            const response = await window.api.updateTask(id, taskData);
            await this.loadTasks();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to update task:', error);
            throw error;
        }
    }

    async deleteTask(id) {
        try {
            const response = await window.api.deleteTask(id);
            await this.loadTasks();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to delete task:', error);
            throw error;
        }
    }

    async toggleTaskComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            return this.updateTask(id, task);
        }
    }

    getTodaysTasks() {
        const today = new Date().toISOString().split('T')[0];
        return this.tasks.filter(task => {
            if (!task.deadline) return false;
            return task.deadline === today;
        });
    }

    // Goals Management
    async loadGoals() {
        try {
            const response = await window.api.getGoals();
            this.goals = response.goals || [];
            return this.goals;
        } catch (error) {
            console.error('Failed to load goals:', error);
            this.goals = [];
            return [];
        }
    }

    async addGoal(goalData) {
        try {
            const response = await window.api.createGoal(goalData);
            await this.loadGoals();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to add goal:', error);
            throw error;
        }
    }

    async updateGoal(id, goalData) {
        try {
            const response = await window.api.updateGoal(id, goalData);
            await this.loadGoals();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to update goal:', error);
            throw error;
        }
    }

    async deleteGoal(id) {
        try {
            const response = await window.api.deleteGoal(id);
            await this.loadGoals();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to delete goal:', error);
            throw error;
        }
    }

    getActiveGoals() {
        return this.goals.filter(goal => !goal.completed);
    }

    // Habits Management
    async loadHabits() {
        try {
            const response = await window.api.getHabits();
            this.habits = response.habits || [];
            return this.habits;
        } catch (error) {
            console.error('Failed to load habits:', error);
            this.habits = [];
            return [];
        }
    }

    async addHabit(habitData) {
        try {
            const response = await window.api.createHabit(habitData);
            await this.loadHabits();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to add habit:', error);
            throw error;
        }
    }

    async updateHabit(id, habitData) {
        try {
            const response = await window.api.updateHabit(id, habitData);
            await this.loadHabits();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to update habit:', error);
            throw error;
        }
    }

    async deleteHabit(id) {
        try {
            const response = await window.api.deleteHabit(id);
            await this.loadHabits();
            this.notifyDataChange();
            return response;
        } catch (error) {
            console.error('Failed to delete habit:', error);
            throw error;
        }
    }

    getDailyHabits() {
        return this.habits;
    }

    // User Stats Management
    loadUserStats() {
        // Get from currentUser (actual logged in user)
        const currentUserStr = localStorage.getItem('currentUser');
        if (currentUserStr) {
            try {
                const user = JSON.parse(currentUserStr);
                return {
                    level: user.Level || 1,
                    currentXp: user.XP || 0,
                    maxXp: (user.Level || 1) * 100,
                    current_streak: 0
                };
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
        
        return {
            level: 1,
            currentXp: 0,
            maxXp: 100,
            current_streak: 0
        };
    }

    getUserStats() {
        // Always get fresh data from localStorage
        return this.loadUserStats();
    }

    saveUserStats() {
        // Stats are now managed through currentUser, no need for separate storage
        if (typeof updateNavbarUserInfo === 'function') {
            updateNavbarUserInfo();
        }
    }

    addXP(amount) {
        // XP is now managed through the reward system
        console.log('XP should be added through the reward API');
    }

    // Event notification
    notifyDataChange() {
        window.dispatchEvent(new CustomEvent('dataUpdated'));
    }
}

// Create global instance
if (typeof window !== 'undefined') {
    window.dataManager = new DataManager();
}
