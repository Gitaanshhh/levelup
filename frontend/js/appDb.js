/**const API_BASE_URL = 'http://127.0.0.1:8000';

 * Data Manager - Handles all data operations and syncs with backend API

 * Requires api.js to be loaded first// Helper function for API calls

 */async function apiCall(endpoint, method = 'GET', data = null) {

class DataManager {    try {

    constructor() {        const options = {

        this.tasks = [];            method,

        this.goals = [];            headers: {

        this.habits = [];                'Content-Type': 'application/json',

        this.stats = this.loadUserStats();            },

                };

        // Load data from backend

        this.loadAllData();        if (data) {

    }            options.body = JSON.stringify(data);

        }

    // Load all data from backend

    async loadAllData() {        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

        try {        

            await Promise.all([        if (!response.ok) {

                this.loadTasks(),            throw new Error(`API call failed: ${response.statusText}`);

                this.loadGoals(),        }

                this.loadHabits()

            ]);        return await response.json();

            this.notifyDataChange();    } catch (error) {

        } catch (error) {        console.error('API call failed:', error);

            console.error('Failed to load data:', error);        throw error;

        }    }

    }}



    // Tasks Managementclass NotesManager {

    async loadTasks() {    constructor() {

        try {        this.tasks = [];

            const response = await window.api.getTasks();        this.goals = [];

            this.tasks = response.tasks || [];        this.habits = [];

            return this.tasks;        this.achievements = [];

        } catch (error) {        this.stats = {

            console.error('Failed to load tasks:', error);            level: 1,

            this.tasks = [];            current_xp: 0,

            return [];            xp_to_next_level: 1000,

        }            current_streak: 0

    }        };

        

    async addTask(taskData) {        // Initialize collections

        try {        this.loadAllData().catch(error => {

            const response = await window.api.createTask(taskData);            console.error('Failed to load initial data:', error);

            await this.loadTasks();            // Initialize with some sample data if API fails

            this.notifyDataChange();            this.initializeSampleData();

            return response;        });

        } catch (error) {

            console.error('Failed to add task:', error);        // Set up event listeners for real-time updates

            throw error;        window.addEventListener('dataUpdated', () => {

        }            this.refreshDashboard();

    }        });

    }

    async updateTask(id, taskData) {

        try {    refreshDashboard() {

            const response = await window.api.updateTask(id, taskData);        // Call the dashboard update functions

            await this.loadTasks();        if (typeof updateQuestProgress === 'function') updateQuestProgress();

            this.notifyDataChange();        if (typeof loadQuests === 'function') loadQuests();

            return response;        if (typeof loadGoals === 'function') loadGoals();

        } catch (error) {        if (typeof loadHabits === 'function') loadHabits();

            console.error('Failed to update task:', error);        if (typeof updateXPProgress === 'function') updateXPProgress();

            throw error;        if (typeof updateStreakFlame === 'function') updateStreakFlame();

        }    }

    }

    notifyDataChange() {

    async deleteTask(id) {        // Dispatch a custom event that components can listen to

        try {        window.dispatchEvent(new CustomEvent('dataUpdated'));

            const response = await window.api.deleteTask(id);    }

            await this.loadTasks();

            this.notifyDataChange();    initializeSampleData() {

            return response;        // Sample tasks

        } catch (error) {        this.tasks = [

            console.error('Failed to delete task:', error);            {

            throw error;                id: 1,

        }                title: "Complete project documentation",

    }                description: "Write comprehensive docs for the levelup project",

                difficulty: "medium",

    async toggleTaskComplete(id) {                completed: false,

        const task = this.tasks.find(t => t.id === id);                deadline: new Date().toISOString().split('T')[0]

        if (task) {            },

            task.completed = !task.completed;            {

            return this.updateTask(id, task);                id: 2,

        }                title: "Exercise routine",

    }                description: "30 minutes of cardio",

                difficulty: "hard",

    getTodaysTasks() {                completed: false,

        const today = new Date().toISOString().split('T')[0];                deadline: new Date().toISOString().split('T')[0]

        return this.tasks.filter(task => {            }

            if (!task.deadline) return false;        ];

            return task.deadline === today;

        });        // Sample goals

    }        this.goals = [

            {

    // Goals Management                id: 1,

    async loadGoals() {                title: "Learn TypeScript",

        try {                description: "Master TypeScript fundamentals",

            const response = await window.api.getGoals();                difficulty: "medium",

            this.goals = response.goals || [];                progress: 45,

            return this.goals;                deadline: "2025-12-31"

        } catch (error) {            },

            console.error('Failed to load goals:', error);            {

            this.goals = [];                id: 2,

            return [];                title: "Build Portfolio",

        }                description: "Create an impressive dev portfolio",

    }                difficulty: "hard",

                progress: 30,

    async addGoal(goalData) {                deadline: "2025-11-30"

        try {            }

            const response = await window.api.createGoal(goalData);        ];

            await this.loadGoals();

            this.notifyDataChange();        // Sample habits

            return response;        this.habits = [

        } catch (error) {            {

            console.error('Failed to add goal:', error);                id: 1,

            throw error;                title: "Drink Water",

        }                description: "8 glasses per day",

    }                difficulty: "easy",

                icon: "💧",

    async updateGoal(id, goalData) {                progress: 50,

        try {                daily_target: 8

            const response = await window.api.updateGoal(id, goalData);            },

            await this.loadGoals();            {

            this.notifyDataChange();                id: 2,

            return response;                title: "Read",

        } catch (error) {                description: "Read for 30 minutes",

            console.error('Failed to update goal:', error);                difficulty: "medium",

            throw error;                icon: "📚",

        }                progress: 0,

    }                daily_target: 1

            }

    async deleteGoal(id) {        ];

        try {

            const response = await window.api.deleteGoal(id);        // Sample achievements

            await this.loadGoals();        this.achievements = [

            this.notifyDataChange();            {

            return response;                id: 1,

        } catch (error) {                title: "Early Bird",

            console.error('Failed to delete goal:', error);                description: "Complete 5 tasks before noon",

            throw error;                icon: "🌅",

        }                unlocked: true

    }            },

            {

    getActiveGoals() {                id: 2,

        return this.goals.filter(goal => !goal.completed);                title: "Goal Getter",

    }                description: "Complete 3 goals",

                icon: "🎯",

    // Habits Management                unlocked: false

    async loadHabits() {            }

        try {        ];

            const response = await window.api.getHabits();        

            this.habits = response.habits || [];        // Trigger UI updates

            return this.habits;        this.notifyDataChange();

        } catch (error) {    }

            console.error('Failed to load habits:', error);

            this.habits = [];    // Data retrieval methods

            return [];    getTodaysTasks() {

        }        const today = new Date();

    }        today.setHours(0, 0, 0, 0);

        // Ensure tasks is an array (backend may return an object)

    async addHabit(habitData) {        const tasks = Array.isArray(this.tasks) ? this.tasks : (this.tasks ? Object.values(this.tasks) : []);

        try {        return tasks.filter(task => {

            const response = await window.api.createHabit(habitData);            if (!task || !task.deadline) return false;

            await this.loadHabits();            const taskDate = new Date(task.deadline);

            this.notifyDataChange();            taskDate.setHours(0, 0, 0, 0);

            return response;            return taskDate.getTime() === today.getTime();

        } catch (error) {        });

            console.error('Failed to add habit:', error);    }

            throw error;

        }    getActiveGoals() {

    }        const goals = Array.isArray(this.goals) ? this.goals : (this.goals ? Object.values(this.goals) : []);

        return goals.filter(goal => (goal && typeof goal.progress === 'number') ? goal.progress < 100 : true);

    async updateHabit(id, habitData) {    }

        try {

            const response = await window.api.updateHabit(id, habitData);    getDailyHabits() {

            await this.loadHabits();        return Array.isArray(this.habits) ? this.habits : (this.habits ? Object.values(this.habits) : []);

            this.notifyDataChange();    }

            return response;

        } catch (error) {    getAchievements() {

            console.error('Failed to update habit:', error);        return Array.isArray(this.achievements) ? this.achievements : (this.achievements ? Object.values(this.achievements) : []);

            throw error;    }

        }

    }    getUserStats() {

        return this.stats;

    async deleteHabit(id) {    }

        try {

            const response = await window.api.deleteHabit(id);    // Data management methods

            await this.loadHabits();    async loadAllData() {

            this.notifyDataChange();        try {

            return response;            const tasksResponse = await fetch(`${API_BASE_URL}/tasks/`).catch(() => null);

        } catch (error) {            if (tasksResponse && tasksResponse.ok) {

            console.error('Failed to delete habit:', error);                this.tasks = await tasksResponse.json();

            throw error;            }

        }

    }            const goalsResponse = await fetch(`${API_BASE_URL}/goals/`).catch(() => null);

            if (goalsResponse && goalsResponse.ok) {

    getDailyHabits() {                this.goals = await goalsResponse.json();

        return this.habits;            }

    }

            const habitsResponse = await fetch(`${API_BASE_URL}/habits/`).catch(() => null);

    // User Stats Management            if (habitsResponse && habitsResponse.ok) {

    loadUserStats() {                this.habits = await habitsResponse.json();

        const stored = localStorage.getItem('levelup_user_stats');            }

        if (stored) {

            try {            this.notifyDataChange();

                return JSON.parse(stored);        } catch (error) {

            } catch (e) {            console.error('Error loading data:', error);

                console.error('Error parsing stats:', e);            throw error;

            }        }

        }    }

        return {

            level: 85,    async addTask(task) {

            currentXp: 850000,        try {

            maxXp: 920000,            const response = await fetch(`${API_BASE_URL}/tasks/`, {

            streak: 15                method: 'POST',

        };                headers: { 'Content-Type': 'application/json' },

    }                body: JSON.stringify(task)

            }).catch(() => null);

    saveUserStats() {

        localStorage.setItem('levelup_user_stats', JSON.stringify(this.stats));            if (response && response.ok) {

        if (typeof updateNavbarUserInfo === 'function') {                const newTask = await response.json();

            updateNavbarUserInfo();                this.tasks.push(newTask);

        }            } else {

    }                // Fallback to local storage if API fails

                const newTask = {

    addXP(amount) {                    ...task,

        this.stats.currentXp += amount;                    id: Date.now(),

        while (this.stats.currentXp >= this.stats.maxXp) {                    created_at: new Date().toISOString()

            this.stats.currentXp -= this.stats.maxXp;                };

            this.stats.level++;                this.tasks.push(newTask);

            this.stats.maxXp = Math.floor(this.stats.maxXp * 1.1);            }

        }            

        this.saveUserStats();            this.notifyDataChange();

    }            return this.tasks[this.tasks.length - 1];

        } catch (error) {

    // Event notification            console.error('Error adding task:', error);

    notifyDataChange() {            throw error;

        window.dispatchEvent(new CustomEvent('dataUpdated'));        }

    }    }

}

    async addGoal(goal) {

// Create global instance        try {

if (typeof window !== 'undefined') {            const response = await fetch(`${API_BASE_URL}/goals/`, {

    window.dataManager = new DataManager();                method: 'POST',

}                headers: { 'Content-Type': 'application/json' },

                body: JSON.stringify(goal)
            }).catch(() => null);

            if (response && response.ok) {
                const newGoal = await response.json();
                this.goals.push(newGoal);
            } else {
                // Fallback to local storage if API fails
                const newGoal = {
                    ...goal,
                    id: Date.now(),
                    created_at: new Date().toISOString()
                };
                this.goals.push(newGoal);
            }

            this.notifyDataChange();
            return this.goals[this.goals.length - 1];
        } catch (error) {
            console.error('Error adding goal:', error);
            throw error;
        }
    }

    async addHabit(habit) {
        try {
            const response = await fetch(`${API_BASE_URL}/habits/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(habit)
            }).catch(() => null);

            if (response && response.ok) {
                const newHabit = await response.json();
                this.habits.push(newHabit);
            } else {
                // Fallback to local storage if API fails
                const newHabit = {
                    ...habit,
                    id: Date.now(),
                    created_at: new Date().toISOString(),
                    icon: '⭐' // Default icon
                };
                this.habits.push(newHabit);
            }

            this.notifyDataChange();
            return this.habits[this.habits.length - 1];
        } catch (error) {
            console.error('Error adding habit:', error);
            throw error;
        }
    }

    async updateTaskStatus(taskId, completed) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) throw new Error('Task not found');

        try {
            const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed })
            }).catch(() => null);

            if (response && response.ok) {
                const updatedTask = await response.json();
                const index = this.tasks.findIndex(t => t.id === taskId);
                this.tasks[index] = updatedTask;
            } else {
                // Fallback to local update if API fails
                task.completed = completed;
            }

            // Update XP
            if (completed) {
                this.addXP(this.calculateTaskXP(task.difficulty));
            }

            this.notifyDataChange();
            return task;
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    }

    async updateHabitProgress(habitId, progress) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) throw new Error('Habit not found');

        try {
            const response = await fetch(`${API_BASE_URL}/habits/${habitId}/`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ progress })
            }).catch(() => null);

            if (response && response.ok) {
                const updatedHabit = await response.json();
                const index = this.habits.findIndex(h => h.id === habitId);
                this.habits[index] = updatedHabit;
            } else {
                // Fallback to local update if API fails
                habit.progress = progress;
            }

            // Add XP if habit completed
            if (progress >= 100) {
                this.addXP(this.calculateTaskXP(habit.difficulty));
            }

            this.notifyDataChange();
            return habit;
        } catch (error) {
            console.error('Error updating habit:', error);
            throw error;
        }
    }

    calculateTaskXP(difficulty) {
        const xpValues = {
            easy: 50,
            medium: 100,
            hard: 200
        };
        return xpValues[difficulty] || 50;
    }

    addXP(amount) {
        this.stats.current_xp += amount;
        if (this.stats.current_xp >= this.stats.xp_to_next_level) {
            this.levelUp();
        }
        this.notifyDataChange();
    }

    levelUp() {
        this.stats.level += 1;
        this.stats.current_xp -= this.stats.xp_to_next_level;
        this.stats.xp_to_next_level = Math.round(this.stats.xp_to_next_level * 1.5);
        this.notifyDataChange();
    }

    getTask(taskId) {
        return this.tasks.find(t => t.id === taskId);
    }

    getGoal(goalId) {
        return this.goals.find(g => g.id === goalId);
    }

    getHabit(habitId) {
        return this.habits.find(h => h.id === habitId);
    }
}

// Initialize the NotesManager when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // expose the manager globally so alternate UI scripts can read the data
    window.notesManager = new NotesManager();
});