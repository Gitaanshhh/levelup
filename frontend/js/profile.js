// Profile Page - Display actual user data
document.addEventListener('DOMContentLoaded', async () => {
    await loadUserProfile();
    await loadUserStats();
});

async function loadUserProfile() {
    try {
        // Get current user from localStorage
        const userStr = localStorage.getItem('currentUser');
        console.log('Profile - currentUser from localStorage:', userStr);
        
        if (!userStr) {
            console.error('No user data found');
            return;
        }

        const user = JSON.parse(userStr);
        console.log('Profile - Parsed user data:', user);
        
        // Update profile sidebar
        document.getElementById('profileUsername').textContent = user.Username || user.Name || 'User';
        document.getElementById('profileEmail').textContent = user.Mail || 'No email';
        document.getElementById('profileLevel').textContent = user.Level || 0;
        document.getElementById('profileXP').textContent = (user.XP || 0).toLocaleString();
        document.getElementById('profilePoints').textContent = (user.Points || 0).toLocaleString();
        
        // Update account information section
        document.getElementById('infoName').textContent = user.Name || 'N/A';
        document.getElementById('infoUsername').textContent = user.Username || 'N/A';
        document.getElementById('infoEmail').textContent = user.Mail || 'N/A';
        document.getElementById('infoLevel').textContent = user.Level || 0;
        document.getElementById('infoXP').textContent = (user.XP || 0).toLocaleString();
        document.getElementById('infoPoints').textContent = (user.Points || 0).toLocaleString();
        
        // Generate avatar initials
        const initials = getInitials(user.Name || user.Username || 'User');
        document.getElementById('avatarInitials').textContent = initials;
        
    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}

async function loadUserStats() {
    try {
        // Load tasks
        const tasksResponse = await window.api.getTasks();
        const tasks = tasksResponse.tasks || [];
        const totalTasks = tasks.reduce((sum, task) => sum + (task.Items?.length || 0), 0);
        const completedTasks = tasks.reduce((sum, task) => 
            sum + (task.Items?.filter(item => item.Completed).length || 0), 0
        );
        
        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
        
        // Load goals
        const goalsResponse = await window.api.getGoals();
        const goals = goalsResponse.goals || [];
        document.getElementById('totalGoals').textContent = goals.length;
        
        // Load habits
        const habitsResponse = await window.api.getHabits();
        const habits = habitsResponse.habits || [];
        document.getElementById('totalHabits').textContent = habits.length;
        
    } catch (error) {
        console.error('Error loading user stats:', error);
        // Set defaults on error
        document.getElementById('totalTasks').textContent = '0';
        document.getElementById('totalGoals').textContent = '0';
        document.getElementById('totalHabits').textContent = '0';
        document.getElementById('completedTasks').textContent = '0';
    }
}

function getInitials(name) {
    if (!name) return 'U';
    const words = name.trim().split(' ');
    if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

