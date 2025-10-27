const API_BASE_URL = 'http://127.0.0.1:8000';

// Helper function for API calls
async function apiCall(endpoint, method = 'GET', data = null) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        
        if (!response.ok) {
            throw new Error(`API call failed: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

class NotesManager {
    constructor() {
        this.tasks = [];
        this.goals = [];
        this.habits = [];
        this.achievements = [];
        this.stats = {
            level: 1,
            current_xp: 0,
            xp_to_next_level: 1000,
            current_streak: 0
        };
        
        // Initialize collections
        this.loadAllData().catch(error => {
            console.error('Failed to load initial data:', error);
            // Initialize with some sample data if API fails
            this.initializeSampleData();
        });

        // Set up event listeners for real-time updates
        window.addEventListener('dataUpdated', () => {
            this.refreshDashboard();
        });
    }

    // Ensure arrays are properly initialized
    ensureArraysInitialized() {
        console.log('ensureArraysInitialized called');
        console.log('this.tasks before:', this.tasks, 'IsArray:', Array.isArray(this.tasks));
        console.log('this.goals before:', this.goals, 'IsArray:', Array.isArray(this.goals));
        console.log('this.habits before:', this.habits, 'IsArray:', Array.isArray(this.habits));
        console.log('this.achievements before:', this.achievements, 'IsArray:', Array.isArray(this.achievements));
        
        if (!Array.isArray(this.tasks)) {
            console.log('Initializing this.tasks as array');
            this.tasks = [];
        }
        if (!Array.isArray(this.goals)) {
            console.log('Initializing this.goals as array');
            this.goals = [];
        }
        if (!Array.isArray(this.habits)) {
            console.log('Initializing this.habits as array');
            this.habits = [];
        }
        if (!Array.isArray(this.achievements)) {
            console.log('Initializing this.achievements as array');
            this.achievements = [];
        }
        
        console.log('After initialization:');
        console.log('this.tasks after:', this.tasks, 'IsArray:', Array.isArray(this.tasks));
        console.log('this.goals after:', this.goals, 'IsArray:', Array.isArray(this.goals));
        console.log('this.habits after:', this.habits, 'IsArray:', Array.isArray(this.habits));
        console.log('this.achievements after:', this.achievements, 'IsArray:', Array.isArray(this.achievements));
    }

    refreshDashboard() {
        // Call the dashboard update functions
        if (typeof updateQuestProgress === 'function') updateQuestProgress();
        if (typeof loadQuests === 'function') loadQuests();
        if (typeof loadGoals === 'function') loadGoals();
        if (typeof loadHabits === 'function') loadHabits();
        if (typeof updateXPProgress === 'function') updateXPProgress();
        if (typeof updateStreakFlame === 'function') updateStreakFlame();
    }

    notifyDataChange() {
        // Dispatch a custom event that components can listen to
        window.dispatchEvent(new CustomEvent('dataUpdated'));
    }

    initializeSampleData() {
        // Sample tasks
        this.tasks = [
            {
                id: 1,
                title: "Complete project documentation",
                description: "Write comprehensive docs for the levelup project",
                difficulty: "medium",
                completed: false,
                deadline: new Date().toISOString().split('T')[0]
            },
            {
                id: 2,
                title: "Exercise routine",
                description: "30 minutes of cardio",
                difficulty: "hard",
                completed: false,
                deadline: new Date().toISOString().split('T')[0]
            }
        ];

        // Sample goals
        this.goals = [
            {
                id: 1,
                title: "Learn TypeScript",
                description: "Master TypeScript fundamentals",
                difficulty: "medium",
                progress: 45,
                deadline: "2025-12-31"
            },
            {
                id: 2,
                title: "Build Portfolio",
                description: "Create an impressive dev portfolio",
                difficulty: "hard",
                progress: 30,
                deadline: "2025-11-30"
            }
        ];

        // Sample habits
        this.habits = [
            {
                id: 1,
                title: "Drink Water",
                description: "8 glasses per day",
                difficulty: "easy",
                icon: "💧",
                progress: 50,
                daily_target: 8
            },
            {
                id: 2,
                title: "Read",
                description: "Read for 30 minutes",
                difficulty: "medium",
                icon: "📚",
                progress: 0,
                daily_target: 1
            }
        ];

        // Sample achievements
        this.achievements = [
            {
                id: 1,
                title: "Early Bird",
                description: "Complete 5 tasks before noon",
                icon: "🌅",
                unlocked: true
            },
            {
                id: 2,
                title: "Goal Getter",
                description: "Complete 3 goals",
                icon: "🎯",
                unlocked: false
            }
        ];
        
        // Trigger UI updates
        this.notifyDataChange();
    }

    // Data retrieval methods
    getTodaysTasks() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        // Ensure tasks is an array (backend may return an object)
        const tasks = Array.isArray(this.tasks) ? this.tasks : (this.tasks ? Object.values(this.tasks) : []);
        return tasks.filter(task => {
            if (!task || !task.deadline) return false;
            const taskDate = new Date(task.deadline);
            taskDate.setHours(0, 0, 0, 0);
            return taskDate.getTime() === today.getTime();
        });
    }

    getActiveGoals() {
        const goals = Array.isArray(this.goals) ? this.goals : (this.goals ? Object.values(this.goals) : []);
        return goals.filter(goal => (goal && typeof goal.progress === 'number') ? goal.progress < 100 : true);
    }

    getDailyHabits() {
        return Array.isArray(this.habits) ? this.habits : (this.habits ? Object.values(this.habits) : []);
    }

    getAchievements() {
        return Array.isArray(this.achievements) ? this.achievements : (this.achievements ? Object.values(this.achievements) : []);
    }

    getUserStats() {
        return this.stats;
    }

    // Data management methods
    async loadAllData() {
        try {
            console.log('loadAllData called');
            this.ensureArraysInitialized();
            
            const tasksResponse = await fetch(`${API_BASE_URL}/tasks/`).catch(() => null);
            if (tasksResponse && tasksResponse.ok) {
                const tasksData = await tasksResponse.json();
                const newTasks = Array.isArray(tasksData) ? tasksData : (tasksData.tasks || []);
                console.log('Loading tasks data:', newTasks);
                this.tasks = newTasks;
            }

            const goalsResponse = await fetch(`${API_BASE_URL}/goals/`).catch(() => null);
            if (goalsResponse && goalsResponse.ok) {
                const goalsData = await goalsResponse.json();
                const newGoals = Array.isArray(goalsData) ? goalsData : (goalsData.goals || []);
                console.log('Loading goals data:', newGoals);
                this.goals = newGoals;
            }

            const habitsResponse = await fetch(`${API_BASE_URL}/habits/`).catch(() => null);
            if (habitsResponse && habitsResponse.ok) {
                const habitsData = await habitsResponse.json();
                const newHabits = Array.isArray(habitsData) ? habitsData : (habitsData.habits || []);
                console.log('Loading habits data:', newHabits);
                this.habits = newHabits;
            }

            console.log('After loadAllData - this.goals:', this.goals, 'IsArray:', Array.isArray(this.goals));
            this.notifyDataChange();
        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }

    async addTask(task) {
        try {
            this.ensureArraysInitialized();
            
            const response = await fetch(`${API_BASE_URL}/tasks/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(task)
            }).catch(() => null);

            if (response && response.ok) {
                const result = await response.json();
                // API only returns {id, message}, so we create the full task object
                const newTask = {
                    ...task,
                    id: result.id,
                    created_at: new Date().toISOString(),
                    completed: false
                };
                this.tasks.push(newTask);
            } else {
                // Fallback to local storage if API fails
                const newTask = {
                    ...task,
                    id: Date.now(),
                    created_at: new Date().toISOString(),
                    completed: false
                };
                this.tasks.push(newTask);
            }
            
            this.notifyDataChange();
            return this.tasks[this.tasks.length - 1];
        } catch (error) {
            console.error('Error adding task:', error);
            throw error;
        }
    }

    async addGoal(goal) {
        try {
            console.log('Before ensureArraysInitialized - this.goals:', this.goals, 'Type:', typeof this.goals, 'IsArray:', Array.isArray(this.goals));
            this.ensureArraysInitialized();
            console.log('After ensureArraysInitialized - this.goals:', this.goals, 'Type:', typeof this.goals, 'IsArray:', Array.isArray(this.goals));
            
            const response = await fetch(`${API_BASE_URL}/goals/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(goal)
            }).catch(() => null);

            if (response && response.ok) {
                const result = await response.json();
                console.log('API response result:', result);
                // API only returns {id, message}, so we create the full goal object
                const newGoal = {
                    ...goal,
                    id: result.id,
                    created_at: new Date().toISOString(),
                    progress: 0
                };
                console.log('About to push newGoal:', newGoal, 'to this.goals:', this.goals);
                this.goals.push(newGoal);
            } else {
                // Fallback to local storage if API fails
                const newGoal = {
                    ...goal,
                    id: Date.now(),
                    created_at: new Date().toISOString(),
                    progress: 0
                };
                console.log('About to push newGoal (fallback):', newGoal, 'to this.goals:', this.goals);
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
            this.ensureArraysInitialized();
            
            const response = await fetch(`${API_BASE_URL}/habits/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(habit)
            }).catch(() => null);

            if (response && response.ok) {
                const result = await response.json();
                // API only returns {id, message}, so we create the full habit object
                const newHabit = {
                    ...habit,
                    id: result.id,
                    created_at: new Date().toISOString(),
                    progress: 0,
                    icon: '⭐' // Default icon
                };
                this.habits.push(newHabit);
            } else {
                // Fallback to local storage if API fails
                const newHabit = {
                    ...habit,
                    id: Date.now(),
                    created_at: new Date().toISOString(),
                    progress: 0,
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