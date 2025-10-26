// Update daily stats
function updateDailyStats() {
    const todayTasks = document.getElementById('todayTasks');
    const activeGoals = document.getElementById('activeGoals');
    const habitStreak = document.getElementById('habitStreak');

    if (!todayTasks || !activeGoals || !habitStreak) return;

    // Get the counts from existing data
    const tasksManager = window.notesManager;
    if (!tasksManager) return;

    todayTasks.textContent = tasksManager.tasks.length || 0;
    activeGoals.textContent = tasksManager.goals.length || 0;
    habitStreak.textContent = tasksManager.habits.length || 0;
}

// Initial update when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for notesManager to initialize
    setTimeout(updateDailyStats, 1000);
});