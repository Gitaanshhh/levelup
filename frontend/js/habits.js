/**
 * Habits Page - Simple checklist-based habit tracking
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
            this.updateStreak(habits);
        } catch (error) {
            console.error('Failed to load habits:', error);
            this.habitsList.innerHTML = '<div class="empty-state">Failed to load habits. Make sure backend is running.</div>';
        }
    }

    async createHabit() {
        try {
            const newHabit = {
                Title: 'New Habit',
                Category: 'daily',
                Items: [
                    { Text: '', Completed: false, Frequency: 1 }
                ]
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
            const section = this.createHabitSection(habit);
            this.habitsList.appendChild(section);
        });
    }

    createHabitSection(habit) {
        const section = document.createElement('div');
        section.className = 'habit-section';
        section.setAttribute('data-id', habit.id);
        
        const itemsHtml = (habit.Items || []).map((item, idx) => `
            <div class="habit-item">
                <input type="checkbox" class="habit-checkbox" data-index="${idx}" ${item.Completed ? 'checked' : ''}/>
                <input type="text" class="habit-text" data-index="${idx}" value="${item.Text || ''}" placeholder="Habit description..."/>
                <button class="item-delete-btn" data-index="${idx}">×</button>
            </div>
        `).join('');
        
        section.innerHTML = `
            <div class="habit-header">
                <input type="text" class="habit-title-input" value="${habit.Title || 'Untitled'}" placeholder="Habit Title"/>
                <button class="section-delete-btn" title="Delete Section">×</button>
            </div>
            <div class="habit-items-list">
                ${itemsHtml}
            </div>
            <button class="add-habit-item-btn">+ Add habit</button>
        `;

        this.attachHabitListeners(section, habit);
        return section;
    }

    attachHabitListeners(section, habit) {
        const titleInput = section.querySelector('.habit-title-input');
        const checkboxes = section.querySelectorAll('.habit-checkbox');
        const textInputs = section.querySelectorAll('.habit-text');
        const deleteItemBtns = section.querySelectorAll('.item-delete-btn');
        const addItemBtn = section.querySelector('.add-habit-item-btn');
        const sectionDeleteBtn = section.querySelector('.section-delete-btn');

        titleInput.addEventListener('input', (e) => {
            this.updateHabit(habit.id, { Title: e.target.value });
        });

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                habit.Items[index].Completed = e.target.checked;
                this.updateHabit(habit.id, { Items: habit.Items });
            });
        });

        textInputs.forEach(input => {
            let timeout;
            input.addEventListener('input', (e) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    const index = parseInt(e.target.dataset.index);
                    habit.Items[index].Text = e.target.value;
                    this.updateHabit(habit.id, { Items: habit.Items });
                }, 500);
            });
        });

        deleteItemBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                habit.Items.splice(index, 1);
                this.updateHabit(habit.id, { Items: habit.Items });
            });
        });

        addItemBtn.addEventListener('click', () => {
            habit.Items.push({ Text: '', Completed: false, Frequency: 1 });
            this.updateHabit(habit.id, { Items: habit.Items });
        });

        sectionDeleteBtn.addEventListener('click', () => {
            if (confirm('Delete this habit section?')) {
                this.deleteHabit(habit.id);
            }
        });
    }

    updateStreak(habits) {
        // Calculate streak based on completed habits
        let streak = 0;
        habits.forEach(habit => {
            if (habit.Items) {
                const completedCount = habit.Items.filter(item => item.Completed).length;
                streak += completedCount;
            }
        });
        
        if (this.currentStreak) {
            this.currentStreak.textContent = `${streak} Days`;
        }
    }

    generateCalendar() {
        if (!this.habitCalendar) return;
        
        const calendar = [];
        const today = new Date();
        const daysToShow = 35; // 5 weeks
        
        // Generate calendar grid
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
            const isActive = Math.random() > 0.5; // Mock data - replace with actual
            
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
