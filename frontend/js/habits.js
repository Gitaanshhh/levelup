/**
 * Habits Page - Individual habit cards with streak tracking
 */

class HabitsPageManager {
    constructor() {
        this.habitsList = document.getElementById('habitsList');
        this.addHabitBtn = document.getElementById('addHabitBtn');
        this.habitCalendar = document.getElementById('habitCalendar');
        this.currentStreak = document.getElementById('currentStreak');
        
        if (!this.habitsList || !this.addHabitBtn) {
            console.error('Required elements not found');
            return;
        }
        
        this.init();
    }

    init() {
        this.addHabitBtn.addEventListener('click', () => this.createHabit());
        this.loadHabits();
        this.generateCalendar();
        window.addEventListener('dataUpdated', () => this.loadHabits());
    }

    async loadHabits() {
        try {
            const response = await window.api.getHabits();
            const habits = response.habits || [];
            this.renderHabits(habits);
            this.updateOverallStreak(habits);
        } catch (error) {
            console.error('Failed to load habits:', error);
            this.habitsList.innerHTML = '<div class="empty-state">Failed to load habits. Make sure backend is running.</div>';
        }
    }

    async createHabit() {
        try {
            const colors = ['#9B8DC7', '#E8B86D', '#7CA982', '#6B9AC4'];
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            
            const newHabit = {
                Title: 'New Habit',
                Tag: 'health',
                Completed: false,
                CurrentStreak: 0,
                BestStreak: 0,
                Color: randomColor
            };
            
            await window.api.createHabit(newHabit);
            await this.loadHabits();
        } catch (error) {
            console.error('Failed to create habit:', error);
            alert('Failed to create habit. Make sure backend is running.');
        }
    }

    renderHabits(habits) {
        this.habitsList.innerHTML = '';
        
        if (habits.length === 0) {
            this.habitsList.innerHTML = '<div class="empty-state">No habits yet. Click "+" to add one!</div>';
            return;
        }
        
        habits.forEach(habit => {
            const card = this.createHabitCard(habit);
            this.habitsList.appendChild(card);
        });
    }

    createHabitCard(habit) {
        const card = document.createElement('div');
        card.className = 'habit-card';
        card.setAttribute('data-id', habit.id);
        
        // Create checkboxes for streak visualization
        const currentStreakBoxes = Array(7).fill(0).map((_, i) => 
            i < habit.CurrentStreak ? '✓' : ''
        ).join(' ');
        
        const bestStreakBoxes = Array(7).fill(0).map((_, i) => 
            i < habit.BestStreak ? '✓' : ''
        ).join(' ');
        
        card.innerHTML = `
            <div class="habit-card-header">
                <input type="text" class="habit-title" value="${habit.Title || 'Untitled'}" placeholder="Habit name..."/>
                <button class="habit-delete-btn" title="Delete">×</button>
            </div>
            <div class="habit-progress">
                <span class="progress-text">Progress: 65%</span>
            </div>
            <div class="habit-streak-section">
                <div class="streak-row">
                    <div class="streak-checkboxes">
                        ${[0,1,2,3,4,5,6].map(i => `
                            <input type="checkbox" class="streak-checkbox" ${i < habit.CurrentStreak ? 'checked' : ''} disabled/>
                        `).join('')}
                    </div>
                    <span class="streak-label">Current Streak: ${habit.CurrentStreak}</span>
                </div>
                <div class="streak-row">
                    <div class="streak-checkboxes">
                        ${[0,1,2,3,4,5,6].map(i => `
                            <input type="checkbox" class="streak-checkbox best-streak" ${i < habit.BestStreak ? 'checked' : ''} disabled/>
                        `).join('')}
                    </div>
                    <span class="streak-label">Best Streak: ${habit.BestStreak}</span>
                </div>
            </div>
            <div class="habit-tag-section">
                <select class="habit-tag-select">
                    <option value="health" ${habit.Tag === 'health' ? 'selected' : ''}>Health</option>
                    <option value="fitness" ${habit.Tag === 'fitness' ? 'selected' : ''}>Fitness</option>
                    <option value="mindfulness" ${habit.Tag === 'mindfulness' ? 'selected' : ''}>Mindfulness</option>
                    <option value="learning" ${habit.Tag === 'learning' ? 'selected' : ''}>Learning</option>
                    <option value="productivity" ${habit.Tag === 'productivity' ? 'selected' : ''}>Productivity</option>
                    <option value="finance" ${habit.Tag === 'finance' ? 'selected' : ''}>Finance</option>
                </select>
            </div>
            <div class="habit-xp">
                <span class="xp-badge">+50 EXP</span>
            </div>
        `;

        this.attachHabitCardListeners(card, habit);
        return card;
    }

    attachHabitCardListeners(card, habit) {
        const titleInput = card.querySelector('.habit-title');
        const tagSelect = card.querySelector('.habit-tag-select');
        const deleteBtn = card.querySelector('.habit-delete-btn');

        let titleTimeout;
        titleInput.addEventListener('input', (e) => {
            clearTimeout(titleTimeout);
            titleTimeout = setTimeout(() => {
                this.updateHabit(habit.id, { Title: e.target.value });
            }, 500);
        });

        tagSelect.addEventListener('change', (e) => {
            this.updateHabit(habit.id, { Tag: e.target.value });
        });

        deleteBtn.addEventListener('click', () => {
            if (confirm('Delete this habit?')) {
                this.deleteHabit(habit.id);
            }
        });

        // Make card clickable to toggle completion
        card.addEventListener('click', (e) => {
            // Don't toggle if clicking on input, select, or button
            if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT' && e.target.tagName !== 'BUTTON') {
                this.toggleHabitCompletion(habit);
            }
        });
    }

    async toggleHabitCompletion(habit) {
        const newCompleted = !habit.Completed;
        let newCurrentStreak = habit.CurrentStreak;
        let newBestStreak = habit.BestStreak;

        if (newCompleted) {
            newCurrentStreak = habit.CurrentStreak + 1;
            if (newCurrentStreak > habit.BestStreak) {
                newBestStreak = newCurrentStreak;
            }
            
            // Award XP when habit is completed
            if (window.xpManager) {
                window.xpManager.awardHabitXP(newCurrentStreak);
            }
        } else {
            newCurrentStreak = Math.max(0, habit.CurrentStreak - 1);
        }

        await this.updateHabit(habit.id, {
            Completed: newCompleted,
            CurrentStreak: newCurrentStreak,
            BestStreak: newBestStreak
        });
    }

    updateOverallStreak(habits) {
        // Calculate overall streak from all habits
        const totalStreak = habits.reduce((sum, habit) => sum + habit.CurrentStreak, 0);
        
        if (this.currentStreak) {
            this.currentStreak.textContent = `${totalStreak} Days`;
        }
    }

    generateCalendar() {
        if (!this.habitCalendar) return;
        
        const today = new Date();
        const daysToShow = 35; // 5 weeks
        
        let html = '<div class="calendar-grid">';
        html += '<div class="calendar-header">';
        ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(day => {
            html += `<div class="calendar-day-label">${day}</div>`;
        });
        html += '</div>';
        html += '<div class="calendar-days">';
        
        for (let i = daysToShow - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dayNum = date.getDate();
            const isActive = Math.random() > 0.5; // Mock data - replace with actual habit completion data
            
            html += `<div class="calendar-day ${isActive ? 'active' : ''}">${dayNum}</div>`;
        }
        
        html += '</div></div>';
        this.habitCalendar.innerHTML = html;
    }

    async updateHabit(id, updates) {
        try {
            await window.api.updateHabit(id, updates);
            await this.loadHabits();
        } catch (error) {
            console.error('Failed to update habit:', error);
        }
    }

    async deleteHabit(id) {
        try {
            await window.api.deleteHabit(id);
            await this.loadHabits();
        } catch (error) {
            console.error('Failed to delete habit:', error);
        }
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    new HabitsPageManager();
});
