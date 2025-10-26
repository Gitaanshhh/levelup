document.addEventListener('DOMContentLoaded', function() {
    // Initialize Quick Add Menu
    const quickAddBtn = document.getElementById('quickAddBtn');
    const quickAddMenu = document.getElementById('quickAddMenu');
    let isMenuOpen = false;

    // Toggle Quick Add Menu
    quickAddBtn.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        quickAddMenu.classList.toggle('show', isMenuOpen);
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!quickAddBtn.contains(e.target) && !quickAddMenu.contains(e.target)) {
            isMenuOpen = false;
            quickAddMenu.classList.remove('show');
        }
    });

    // Quick Add Menu Items
    quickAddMenu.addEventListener('click', (e) => {
        const menuItem = e.target.closest('.menu-item');
        if (!menuItem) return;

        const type = menuItem.dataset.type;
        switch (type) {
            case 'task':
                // Call your existing addTask function
                break;
            case 'goal':
                // Call your existing addGoal function
                break;
            case 'habit':
                // Call your existing addHabit function
                break;
        }
        
        isMenuOpen = false;
        quickAddMenu.classList.remove('show');
    });

    // Update Daily Stats
    function updateDailyStats() {
        const todayTasks = document.getElementById('todayTasks');
        const activeGoals = document.getElementById('activeGoals');
        const habitStreak = document.getElementById('habitStreak');

        // Get the counts from your database/storage
        // These are placeholder values - replace with actual data
        todayTasks.textContent = getTodayTasksCount();
        activeGoals.textContent = getActiveGoalsCount();
        habitStreak.textContent = getCurrentStreak();
    }

    // Placeholder functions - replace these with your actual data fetching logic
    function getTodayTasksCount() {
        // Get tasks due today from your storage
        return localStorage.getItem('todayTasks') || 0;
    }

    function getActiveGoalsCount() {
        // Get active goals from your storage
        return localStorage.getItem('activeGoals') || 0;
    }

    function getCurrentStreak() {
        // Get current streak from your storage
        return localStorage.getItem('currentStreak') || 0;
    }

    // Initial update
    updateDailyStats();

    // Update stats periodically
    setInterval(updateDailyStats, 60000); // Update every minute
});