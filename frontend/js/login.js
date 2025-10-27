document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            // Show loading state
            const submitButton = loginForm.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            submitButton.textContent = 'Logging in...';
            submitButton.disabled = true;

            // Call backend API
            const response = await window.api.login(email, password);
            
            console.log('=== LOGIN DEBUG ===');
            console.log('Full login response:', response);
            console.log('User object:', response.user);
            console.log('User fields:', Object.keys(response.user || {}));
            console.log('==================');
            
            if (response.user) {
                console.log('User data to store:', response.user);
                
                // Store login state and user data
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('currentUser', JSON.stringify(response.user));
                
                // Verify it was stored
                console.log('Stored currentUser:', localStorage.getItem('currentUser'));
                
                // Redirect to home page
                window.location.href = 'home.html';
            }
        } catch (error) {
            console.error('Login failed:', error);
            
            // Show error message with animation
            errorMessage.textContent = error.message || 'Invalid email or password';
            errorMessage.classList.add('show');
            
            // Reset button
            const submitButton = loginForm.querySelector('button[type="submit"]');
            submitButton.textContent = 'Sign In';
            submitButton.disabled = false;
            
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