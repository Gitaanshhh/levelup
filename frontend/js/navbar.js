// Navbar User Info Management
document.addEventListener('DOMContentLoaded', () => {
    updateNavbarUserInfo();
});

function updateNavbarUserInfo() {
    // Get user data from currentUser in localStorage
    const userData = getUserData();
    
    // Update username
    const usernameElement = document.getElementById('navUsername');
    if (usernameElement) {
        usernameElement.textContent = userData.username;
    }
    
    // Also update any .navbar-username elements
    const usernameElements = document.querySelectorAll('.navbar-username, .username');
    usernameElements.forEach(el => {
        if (el.id !== 'navUsername') {
            el.textContent = userData.username;
        }
    });
    
    // Update level
    const levelElement = document.getElementById('navLevel');
    if (levelElement) {
        levelElement.textContent = userData.level;
    }
    
    // Update XP
    const currentXpElement = document.getElementById('navCurrentXp');
    const maxXpElement = document.getElementById('navMaxXp');
    const xpFillElement = document.getElementById('navXpFill');
    
    if (currentXpElement && maxXpElement && xpFillElement) {
        const currentXp = userData.currentXp;
        const maxXp = userData.maxXp;
        const xpPercentage = (currentXp / maxXp) * 100;
        
        currentXpElement.textContent = formatNumber(currentXp);
        maxXpElement.textContent = formatNumber(maxXp);
        xpFillElement.style.width = `${xpPercentage}%`;
    }
}

function getUserData() {
    // Try to get current user from localStorage
    const currentUserStr = localStorage.getItem('currentUser');
    console.log('Current user from localStorage:', currentUserStr);
    
    if (currentUserStr) {
        try {
            const user = JSON.parse(currentUserStr);
            console.log('Parsed user data:', user);
            
            return {
                username: user.Username || user.Name || 'User',
                level: user.Level || 1,
                currentXp: user.XP || 0,
                maxXp: calculateMaxXP(user.Level || 1)
            };
        } catch (e) {
            console.error('Error parsing current user:', e);
        }
    }
    
    // Fallback to stats from dataManager
    if (window.dataManager && window.dataManager.stats) {
        const stats = window.dataManager.stats;
        return {
            username: 'User',
            level: stats.level || 1,
            currentXp: stats.currentXp || 0,
            maxXp: stats.maxXp || 1000
        };
    }
    
    // Try levelup_user_stats as last resort
    const storedData = localStorage.getItem('levelup_user_stats');
    if (storedData) {
        try {
            const stats = JSON.parse(storedData);
            return {
                username: 'User',
                level: stats.level || 1,
                currentXp: stats.currentXp || 0,
                maxXp: stats.maxXp || 1000
            };
        } catch (e) {
            console.error('Error parsing user stats:', e);
        }
    }
    
    // Default user data
    return {
        username: 'User',
        level: 1,
        currentXp: 0,
        maxXp: 1000
    };
}

function calculateMaxXP(level) {
    // Simple formula: level * 1000
    return level * 1000;
}

function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(0) + 'K';
    }
    return num.toString();
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.updateNavbarUserInfo = updateNavbarUserInfo;
    window.getUserData = getUserData;
}
