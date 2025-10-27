// Modal functionality
function showLogoutModal() {
    const modal = document.getElementById('logoutModal');
    modal.classList.add('show');
}

function closeLogoutModal() {
    const modal = document.getElementById('logoutModal');
    modal.classList.remove('show');
}

function confirmLogout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Global logout function (now shows modal)
function logout() {
    showLogoutModal();
}

// Get current user
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
        try {
            return JSON.parse(userStr);
        } catch (e) {
            console.error('Error parsing user data:', e);
            return null;
        }
    }
    return null;
}

// Make auth globally available
window.auth = {
    currentUser: null,
    getCurrentUser: getCurrentUser,
    logout: logout
};

// Auth check functionality
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    // Display user info in navbar if available
    const user = getCurrentUser();
    if (user) {
        window.auth.currentUser = user;
        
        const usernameElement = document.querySelector('.navbar-username');
        if (usernameElement) {
            usernameElement.textContent = user.Username || user.Name || 'User';
        }
        
        // Initialize XP Manager with user
        if (window.xpManager) {
            window.xpManager.userId = user.id;
        }
    }
});