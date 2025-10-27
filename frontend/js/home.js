// appDb will be assigned when the DOM is ready. Prefer the singleton created by appDb script.
let appDb;

// Dashboard Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Prefer existing manager created by appDb.js; create one if missing
    appDb = window.notesManager || (window.notesManager = new NotesManager());

    initializeDashboard();
    initializeModal();
    loadQuests();
    loadGoals();
    loadHabits();
    loadAchievements();
    updateXPProgress();
    loadDailyQuote();
    updateStreakFlame();

    // Set up auto-refresh intervals
    setInterval(updateQuestProgress, 60000); // Update progress every minute
    setInterval(updateXPProgress, 60000);
    setInterval(updateStreakFlame, 60000);

    // Ensure add button visibility on load
    updateAddButtonVisibility();
});

// Modal Management
function initializeModal() {
    const modal = document.getElementById('addModal');
    const addButton = document.getElementById('addButton');
    const closeButton = document.querySelector('.close-button');
    const itemTypeSelect = document.getElementById('itemType');
    const addItemForm = document.getElementById('addItemForm');

    // If there is no add button or modal on this page, skip modal setup
    if (!addButton || !modal || !addItemForm || !itemTypeSelect) {
        // Still update visibility in case button exists elsewhere
        updateAddButtonVisibility();
        return;
    }

    // Show modal when FAB is clicked
    addButton.addEventListener('click', () => {
        modal.style.display = 'block';
        document.body.classList.add('modal-open');
    });

    // Close modal when close button is clicked
    if (closeButton) {
        closeButton.addEventListener('click', () => {
            modal.style.display = 'none';
            document.body.classList.remove('modal-open');
            addItemForm.reset();
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.classList.remove('modal-open');
            addItemForm.reset();
        }
    });

    // Show/hide fields based on item type
    itemTypeSelect.addEventListener('change', () => {
        const type = itemTypeSelect.value;
        const deadlineGroup = document.getElementById('deadlineGroup');
        const habitFreq = document.getElementById('habitFrequencyGroup');
        if (deadlineGroup) deadlineGroup.style.display = (type === 'task' || type === 'goal') ? 'block' : 'none';
        if (habitFreq) habitFreq.style.display = type === 'habit' ? 'block' : 'none';
    });

    // Handle form submission
    addItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = {
            type: itemTypeSelect.value,
            title: document.getElementById('itemTitle')?.value || '',
            description: document.getElementById('itemDescription')?.value || '',
            difficulty: document.getElementById('itemDifficulty')?.value || 'easy',
            deadline: document.getElementById('itemDeadline')?.value || null,
            frequency: document.getElementById('itemFrequency')?.value || '1'
        };

        try {
            let result;
            switch(formData.type) {
                case 'task':
                    result = await appDb.addTask({
                        title: formData.title,
                        description: formData.description,
                        difficulty: formData.difficulty,
                        deadline: formData.deadline,
                        completed: false
                    });
                    await loadQuests();
                    break;

                case 'goal':
                    result = await appDb.addGoal({
                        title: formData.title,
                        description: formData.description,
                        difficulty: formData.difficulty,
                        deadline: formData.deadline,
                        progress: 0
                    });
                    await loadGoals();
                    break;

                case 'habit':
                    result = await appDb.addHabit({
                        title: formData.title,
                        description: formData.description,
                        difficulty: formData.difficulty,
                        daily_target: parseInt(formData.frequency) || 1,
                        progress: 0
                    });
                    await loadHabits();
                    break;
            }

            // Show success notification
            showNotification('Item added successfully!', 'success');

            // Close and reset modal
            modal.style.display = 'none';
            document.body.classList.remove('modal-open');
            addItemForm.reset();
            updateAddButtonVisibility();

        } catch (error) {
            console.error('Error adding item:', error);
            showNotification('Failed to add item. Please try again.', 'error');
        }
    });

    // Ensure visibility initially
    updateAddButtonVisibility();
}

// Show the add FAB only where it makes sense (tasks/goals/habits pages)
function updateAddButtonVisibility() {
    const addButton = document.getElementById('addButton');
    if (!addButton) return;

    const hasTasks = !!document.getElementById('dailyQuestList');
    const hasGoals = !!document.getElementById('goalsGrid');
    const hasHabits = !!document.getElementById('habitsGrid');

    // Show button if any of the three sections exist on the page
    if (hasTasks || hasGoals || hasHabits) {
        addButton.style.display = '';
    } else {
        addButton.style.display = 'none';
    }
}

// Dashboard initialization
function initializeDashboard() {
    // Initialize quest list event delegation
    const dailyQuestList = document.getElementById('dailyQuestList');
    if (dailyQuestList) {
        dailyQuestList.addEventListener('click', (e) => {
            if (e.target.classList.contains('quest-checkbox')) {
                toggleQuest(e.target);
            }
        });
    }

    // Initialize tooltips for achievements
    const achievements = document.querySelectorAll('.achievement-badge');
    achievements.forEach(badge => {
        const tooltip = badge.getAttribute('data-tooltip');
        if (tooltip) {
            badge.title = tooltip;
        }
    });

    // Initialize goal cards
    const goalsGrid = document.getElementById('goalsGrid');
    if (goalsGrid) {
        goalsGrid.addEventListener('click', (e) => {
            const goalCard = e.target.closest('.goal-card');
            if (goalCard) {
                showGoalDetails(goalCard.dataset.id);
            }
        });
    }

    // Load user level and stats
    const stats = appDb.getUserStats();
    const levelEl = document.getElementById('levelInfo');
    const streakEl = document.getElementById('currentStreak');
    if (levelEl) levelEl.textContent = `Lvl ${stats.level}`;
    if (streakEl) streakEl.textContent = stats.current_streak;
}

// Quest Management
function loadQuests() {
    const questList = document.getElementById('dailyQuestList');
    if (!questList) return; // nothing to render on this page
    const quests = appDb.getTodaysTasks();

    questList.innerHTML = quests.length > 0 ? quests.map(quest => `
        <div class="quest-item ${quest.completed ? 'completed' : ''}" data-id="${quest.id}">
            <div class="quest-checkbox ${quest.completed ? 'checked' : ''}" 
                 data-id="${quest.id}">
            </div>
            <div class="quest-info">
                <div class="quest-title">${quest.title}</div>
                <div class="quest-difficulty">${quest.difficulty}</div>
            </div>
            <div class="quest-xp">+${calculateXP(quest.difficulty)} XP</div>
        </div>
    `).join('') : '<div class="empty-state">No quests for today</div>';

    updateQuestProgress();
}

function updateQuestProgress() {
    const quests = appDb.getTodaysTasks();
    const completed = quests.filter(q => q.completed).length;
    const total = quests.length;
    const progressBarWrap = document.getElementById('questProgressBar');
    const progressText = document.getElementById('questProgressText');

    if (progressBarWrap && progressBarWrap.querySelector) {
        const progressBar = progressBarWrap.querySelector('.progress-fill');
        if (progressBar) {
            if (total === 0) {
                progressBar.style.width = '0%';
                if (progressText) progressText.textContent = 'No quests';
            } else {
                progressBar.style.width = `${(completed / total) * 100}%`;
                if (progressText) progressText.textContent = `${completed}/${total} Completed`;
            }
        }
    }

    // Update quick stats
    const completedTasksEl = document.getElementById('completedTasks');
    if (completedTasksEl) completedTasksEl.textContent = `${completed}/${total}`;
}

function toggleQuest(checkbox) {
    const questItem = checkbox.closest('.quest-item');
    const questId = parseInt(questItem.dataset.id);
    const completed = !checkbox.classList.contains('checked');

    // Update UI
    checkbox.classList.toggle('checked');
    questItem.classList.toggle('completed');

    // Update data
    appDb.updateTaskStatus(questId, completed).then(() => {
        // Update progress after successful update
        updateQuestProgress();
        updateXPProgress();

        // Add completion animation if completed
        if (completed) {
            showCompletionAnimation(questItem);
        }
    }).catch(error => {
        console.error('Error updating task:', error);
        // Revert UI changes if update failed
        checkbox.classList.toggle('checked');
        questItem.classList.toggle('completed');
        showNotification('Failed to update task', 'error');
    });
}

// Goals Management
function loadGoals() {
    const goalsGrid = document.getElementById('goalsGrid');
    if (!goalsGrid) return;
    const goals = appDb.getActiveGoals();

    goalsGrid.innerHTML = goals.length > 0 ? goals.map(goal => `
        <div class="goal-card" data-id="${goal.id}">
            <h3>${goal.title}</h3>
            <p>${goal.description}</p>
            <div class="goal-progress">
                <div class="progress-bar" style="width: ${goal.progress}%"></div>
            </div>
            <span class="goal-status">${getStatusLabel(goal.progress)}</span>
        </div>
    `).join('') : '<div class="empty-state">No active goals</div>';
}

function showGoalDetails(goalId) {
    const goal = appDb.getGoal(parseInt(goalId));
    if (!goal) return;
    
    // Implementation for showing goal details modal
    showNotification('Goal details view coming soon!', 'info');
}

// Habits Management
function loadHabits() {
    const habitsGrid = document.getElementById('habitsGrid');
    if (!habitsGrid) return;
    const habits = appDb.getDailyHabits();

    habitsGrid.innerHTML = habits.length > 0 ? habits.map(habit => `
        <div class="habit-icon" data-id="${habit.id}">
            <span class="habit-emoji">${habit.icon}</span>
            <div class="habit-progress" style="--progress: ${habit.progress}%"></div>
            <span class="habit-name">${habit.title}</span>
            <span class="habit-target">${habit.progress}/${habit.daily_target}</span>
        </div>
    `).join('') : '<div class="empty-state">No habits tracked</div>';

    // Add click handlers
    habitsGrid.querySelectorAll('.habit-icon').forEach(habit => {
        habit.addEventListener('click', () => toggleHabit(habit));
    });
}

function toggleHabit(habitElement) {
    const habitId = parseInt(habitElement.dataset.id);
    const habit = appDb.getHabit(habitId);
    if (!habit) return;
    
    // Calculate new progress
    const progressIncrement = 100 / habit.daily_target;
    const newProgress = Math.min(100, habit.progress + progressIncrement);
    
    // Update data
    appDb.updateHabitProgress(habitId, newProgress).then(() => {
        // Update UI
        const progressElement = habitElement.querySelector('.habit-progress');
        const targetElement = habitElement.querySelector('.habit-target');
        
        progressElement.style.setProperty('--progress', `${newProgress}%`);
        targetElement.textContent = `${Math.round(newProgress)}/${habit.daily_target}`;
        
        // Show completion animation if 100%
        if (newProgress >= 100) {
            showHabitCompletionAnimation(habitElement);
        }
    }).catch(error => {
        console.error('Error updating habit:', error);
        showNotification('Failed to update habit', 'error');
    });
}

// Achievements Management
function loadAchievements() {
    const achievementsGrid = document.getElementById('achievementsGrid');
    if (!achievementsGrid) return;
    const achievements = appDb.getAchievements();

    achievementsGrid.innerHTML = achievements.length > 0 ? achievements.map(achievement => `
        <div class="achievement-badge ${achievement.unlocked ? '' : 'locked'}"
             data-tooltip="${achievement.description}">
            ${achievement.icon}
        </div>
    `).join('') : '<div class="empty-state">No achievements yet</div>';
}

// XP Progress Management
function updateXPProgress() {
    const stats = appDb.getUserStats();
    const xpFill = document.getElementById('xpFill');
    const xpText = document.getElementById('xpText');
    const levelInfo = document.getElementById('levelInfo');

    if (!xpFill && !xpText && !levelInfo) return;

    const progress = (stats.current_xp / stats.xp_to_next_level) * 100;
    if (xpFill) xpFill.style.width = `${progress}%`;
    if (xpText) xpText.textContent = `Level ${stats.level} — ${stats.current_xp} / ${stats.xp_to_next_level} XP`;
    if (levelInfo) levelInfo.textContent = `Lvl ${stats.level}`;
}

// Streak Management
function updateStreakFlame() {
    const stats = appDb.getUserStats();
    const streakValue = document.querySelector('.flame-value');
    const streakFlame = document.getElementById('streakFlame');
    if (streakValue) streakValue.textContent = stats.current_streak;
    
    // Update flame intensity based on streak
    const intensity = Math.min(stats.current_streak / 30, 1); // Max intensity at 30 day streak
    if (streakFlame) streakFlame.style.setProperty('--flame-intensity', intensity);
}

// Daily Quote
function loadDailyQuote() {
    const quotes = [
        "Every quest completed is a step toward greatness.",
        "Your daily habits shape your destiny.",
        "Level up your life, one task at a time.",
        "The journey of a thousand miles begins with a single quest.",
    ];
    
    const dailyQuote = document.getElementById('dailyQuote');
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    if (dailyQuote) dailyQuote.textContent = randomQuote;
}

// Utility Functions
function calculateXP(difficulty) {
    const xpValues = {
        easy: 50,
        medium: 100,
        hard: 200
    };
    return xpValues[difficulty] || 50;
}

function getStatusLabel(progress) {
    if (progress >= 100) return 'Complete';
    if (progress > 75) return 'Almost There!';
    if (progress > 25) return 'In Progress';
    return 'Just Started';
}

function showCompletionAnimation(element) {
    element.classList.add('completion-animation');
    setTimeout(() => {
        element.classList.remove('completion-animation');
    }, 1000);
}

function showHabitCompletionAnimation(element) {
    element.classList.add('habit-complete-animation');
    setTimeout(() => {
        element.classList.remove('habit-complete-animation');
    }, 1000);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }, 100);
}