document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    // Dummy credentials
    const VALID_EMAIL = 'user@example.com';
    const VALID_PASSWORD = 'password123';

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (email === VALID_EMAIL && password === VALID_PASSWORD) {
            // Store login state
            localStorage.setItem('isLoggedIn', 'true');
            
            // Redirect to home page
            window.location.href = 'home.html';
        } else {
            // Show error message with animation
            errorMessage.classList.add('show');
            
            // Remove animation class after shake animation
            setTimeout(() => {
                errorMessage.classList.remove('show');
            }, 3000);
        }
    });

    // Check if user is already logged in
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'home.html';
    }
});