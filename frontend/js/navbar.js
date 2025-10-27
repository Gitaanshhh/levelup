// Navbar User Info Management
document.addEventListener('DOMContentLoaded', () => {
    updateNavbarUserInfo();
});

function updateNavbarUserInfo() {
    // Get user data from localStorage or default values
    const userData = getUserData();
    
    // Update username
    const usernameElement = document.getElementById('navUsername');
    if (usernameElement) {
        usernameElement.textContent = userData.username || 'Jinwou';
    }
    
    // Update level
    const levelElement = document.getElementById('navLevel');
    if (levelElement) {
        levelElement.textContent = userData.level || 85;
    }
    
    // Update XP
    const currentXpElement = document.getElementById('navCurrentXp');
    const maxXpElement = document.getElementById('navMaxXp');
    const xpFillElement = document.getElementById('navXpFill');
    
    if (currentXpElement && maxXpElement && xpFillElement) {
        const currentXp = userData.currentXp || 850000;
        const maxXp = userData.maxXp || 920000;
        const xpPercentage = (currentXp / maxXp) * 100;
        
        currentXpElement.textContent = formatNumber(currentXp);
        maxXpElement.textContent = formatNumber(maxXp);
        xpFillElement.style.width = `${xpPercentage}%`;
    }
}

function getUserData() {
    // Try to get from dataManager first, then localStorage
    if (window.dataManager && window.dataManager.stats) {
        const stats = window.dataManager.stats;
        return {
            username: 'Jinwou',
            level: stats.level,
            currentXp: stats.currentXp,
            maxXp: stats.maxXp
        };
    }
    
    const storedData = localStorage.getItem('levelup_user_stats');
    if (storedData) {
        try {
            const stats = JSON.parse(storedData);
            return {
                username: 'Jinwou',
                level: stats.level || 85,
                currentXp: stats.currentXp || 850000,
                maxXp: stats.maxXp || 920000
            };
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
    
    // Default user data
    return {
        username: 'Jinwou',
        level: 85,
        currentXp: 850000,
        maxXp: 920000
    };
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
