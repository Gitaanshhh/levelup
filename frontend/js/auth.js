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
    window.location.href = 'login.html';
}

// Global logout function (now shows modal)
function logout() {
    showLogoutModal();
}

// Auth check functionality
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
});