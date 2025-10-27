// Dashboard Initialization
document.addEventListener('DOMContentLoaded', () => {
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

    // Update add button visibility on load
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
                    result = await window.dataManager.addTask({
                        title: formData.title,
                        description: formData.description,
                        difficulty: formData.difficulty,
                        deadline: formData.deadline,
                        completed: false
                    });
                    await loadQuests();
                    break;

                case 'goal':
                    result = await window.dataManager.addGoal({
                        title: formData.title,
                        description: formData.description,
                        difficulty: formData.difficulty,
                        deadline: formData.deadline,
                        progress: 0
                    });
                    await loadGoals();
                    break;

                case 'habit':
                    result = await window.dataManager.addHabit({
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
    const stats = window.dataManager.getUserStats();
    const levelEl = document.getElementById('levelInfo');
    const streakEl = document.getElementById('currentStreak');
    if (levelEl) levelEl.textContent = `Lvl ${stats.level}`;
    if (streakEl) streakEl.textContent = stats.current_streak;
}

// Quest Management
// Get today's date in IST timezone
function getTodayIST() {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
    const istDate = new Date(now.getTime() + istOffset);
    return istDate.toISOString().split('T')[0]; // Returns YYYY-MM-DD
}

async function loadQuests() {
    const questList = document.getElementById('dailyQuestList');
    if (!questList) {
        console.error('dailyQuestList element not found');
        return;
    }
    
    try {
        console.log('Loading quests...');
        const response = await window.api.getTasks();
        console.log('Tasks API response:', response);
        const allTasks = response.tasks || [];
        console.log('All tasks:', allTasks.length);
        const today = getTodayIST();
        console.log('Today IST:', today);
        
        // Filter for daily tasks only
        const dailyTasks = allTasks.filter(taskCollection => 
            taskCollection.Category === 'daily'
        );
        console.log('Daily tasks:', dailyTasks.length);
        
        // Flatten to individual tasks
        const quests = dailyTasks.flatMap(collection => 
            (collection.Items || []).map(item => ({
                id: `${collection.id}-${item.Text}`,
                title: item.Text,
                completed: item.Completed || false,
                difficulty: item.Priority || 5
            }))
        ).filter(quest => quest.title);
        
        console.log('Filtered quests:', quests.length);

        questList.innerHTML = quests.length > 0 ? quests.map(quest => `
            <div class="quest-item ${quest.completed ? 'completed' : ''}" data-id="${quest.id}">
                <div class="quest-checkbox ${quest.completed ? 'checked' : ''}" 
                     data-id="${quest.id}">
                </div>
                <div class="quest-info">
                    <div class="quest-title">${quest.title}</div>
                    <div class="quest-difficulty">Priority: ${quest.difficulty}</div>
                </div>
                <div class="quest-xp">+${calculateXP(quest.difficulty)} XP</div>
            </div>
        `).join('') : '<div class="empty-state">No daily tasks found. Add a task with category "daily" from Tasks page.</div>';

        updateQuestProgress(quests);
    } catch (error) {
        console.error('Failed to load quests:', error);
        questList.innerHTML = '<div class="empty-state">Failed to load quests</div>';
    }
}

function updateQuestProgress(quests = []) {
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
    window.dataManager.updateTaskStatus(questId, completed).then(() => {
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
async function loadGoals() {
    const goalsGrid = document.getElementById('goalsGrid');
    if (!goalsGrid) {
        console.error('goalsGrid element not found');
        return;
    }
    
    try {
        console.log('Loading goals...');
        const response = await window.api.getGoals();
        console.log('Goals API response:', response);
        const allGoals = response.goals || [];
        console.log('All goals:', allGoals.length);
        const today = getTodayIST();
        console.log('Today IST:', today);
        
        // Filter goals with items that have today's deadline
        const todaysGoals = allGoals.filter(goal => 
            (goal.Items || []).some(item => item.Deadline === today)
        ).map(goal => ({
            id: goal.id,
            title: goal.Title || 'Untitled Goal',
            items: (goal.Items || []).filter(item => item.Deadline === today),
            category: goal.Category
        }));
        
        console.log('Today\'s goals:', todaysGoals.length);

        goalsGrid.innerHTML = todaysGoals.length > 0 ? todaysGoals.map(goal => `
            <div class="goal-card" data-id="${goal.id}">
                <h3>${goal.title}</h3>
                <div class="goal-items">
                    ${goal.items.map(item => `
                        <div class="goal-item-dash">
                            <input type="checkbox" ${item.Completed ? 'checked' : ''} />
                            <span>${item.Text}</span>
                        </div>
                    `).join('')}
                </div>
                <span class="goal-category">${goal.category}</span>
            </div>
        `).join('') : '<div class="empty-state">No goals due today. Add goals with deadline from Goals page.</div>';
    } catch (error) {
        console.error('Failed to load goals:', error);
        goalsGrid.innerHTML = '<div class="empty-state">Failed to load goals</div>';
    }
}

function showGoalDetails(goalId) {
    const goal = window.dataManager.getGoal(parseInt(goalId));
    if (!goal) return;
    
    // Implementation for showing goal details modal
    showNotification('Goal details view coming soon!', 'info');
}

// Habits Management
async function loadHabits() {
    const habitsGrid = document.getElementById('habitsGrid');
    if (!habitsGrid) {
        console.error('habitsGrid element not found');
        return;
    }
    
    try {
        console.log('Loading habits...');
        const response = await window.api.getHabits();
        console.log('Habits API response:', response);
        const habits = response.habits || [];
        console.log('Habits count:', habits.length);

        habitsGrid.innerHTML = habits.length > 0 ? habits.map(habit => `
            <div class="habit-item-dash" data-id="${habit.id}">
                <input type="checkbox" 
                       class="habit-checkbox-dash" 
                       ${habit.Completed ? 'checked' : ''} 
                       data-id="${habit.id}" />
                <span class="habit-name-dash">${habit.Title || 'Untitled Habit'}</span>
                <span class="habit-streak-dash">🔥 ${habit.CurrentStreak || 0}</span>
            </div>
        `).join('') : '<div class="empty-state">No habits yet. Add habits from Habits page.</div>';

        // Add click handlers for checkboxes
        habitsGrid.querySelectorAll('.habit-checkbox-dash').forEach(checkbox => {
            checkbox.addEventListener('change', async (e) => {
                const habitId = e.target.dataset.id;
                const habit = habits.find(h => h.id === habitId);
                if (!habit) return;
                
                const newCompleted = e.target.checked;
                let newCurrentStreak = habit.CurrentStreak || 0;
                let newBestStreak = habit.BestStreak || 0;

                if (newCompleted) {
                    newCurrentStreak += 1;
                    if (newCurrentStreak > newBestStreak) {
                        newBestStreak = newCurrentStreak;
                    }
                } else {
                    newCurrentStreak = Math.max(0, newCurrentStreak - 1);
                }

                try {
                    await window.api.updateHabit(habitId, {
                        Completed: newCompleted,
                        CurrentStreak: newCurrentStreak,
                        BestStreak: newBestStreak
                    });
                    loadHabits(); // Reload to show updated streak
                } catch (error) {
                    console.error('Failed to update habit:', error);
                    e.target.checked = !newCompleted; // Revert checkbox
                }
            });
        });
    } catch (error) {
        console.error('Failed to load habits:', error);
        habitsGrid.innerHTML = '<div class="empty-state">Failed to load habits</div>';
    }
}

// Achievements Management
function loadAchievements() {
    const achievementsGrid = document.getElementById('achievementsGrid');
    if (!achievementsGrid) return;
    const achievements = window.dataManager.getAchievements();

    achievementsGrid.innerHTML = achievements.length > 0 ? achievements.map(achievement => `
        <div class="achievement-badge ${achievement.unlocked ? '' : 'locked'}"
             data-tooltip="${achievement.description}">
            ${achievement.icon}
        </div>
    `).join('') : '<div class="empty-state">No achievements yet</div>';
}

// XP Progress Management
function updateXPProgress() {
    const stats = window.dataManager.getUserStats();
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
    const stats = window.dataManager.getUserStats();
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
