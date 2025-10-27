document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get form values
        const name = document.getElementById('name').value.trim();
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Hide previous messages
        errorMessage.classList.remove('show');
        successMessage.classList.remove('show');

        // Validate passwords match
        if (password !== confirmPassword) {
            showError('Passwords do not match');
            return;
        }

        // Validate username length
        if (username.length < 3) {
            showError('Username must be at least 3 characters long');
            return;
        }

        // Validate password length
        if (password.length < 6) {
            showError('Password must be at least 6 characters long');
            return;
        }

        try {
            // Show loading state
            const submitButton = signupForm.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            submitButton.textContent = 'Creating account...';
            submitButton.disabled = true;

            // Prepare user data
            const userData = {
                Name: name,
                Username: username,
                Mail: email,
                Password: password,
                Level: 1,
                Points: 0,
                XP: 0
            };

            // Call backend API
            const response = await window.api.register(userData);
            
            if (response.user) {
                // Show success message
                successMessage.textContent = 'Account created successfully! Redirecting to login...';
                successMessage.classList.add('show');
                
                // Redirect to login after 2 seconds
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            }
        } catch (error) {
            console.error('Registration failed:', error);
            
            // Parse error message
            let errorText = 'Registration failed. Please try again.';
            if (error.message) {
                if (error.message.includes('already registered')) {
                    errorText = 'This email is already registered. Please login instead.';
                } else {
                    errorText = error.message;
                }
            }
            
            showError(errorText);
            
            // Reset button
            const submitButton = signupForm.querySelector('button[type="submit"]');
            submitButton.textContent = 'Create Account';
            submitButton.disabled = false;
        }
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        
        // Remove animation class after shake animation
        setTimeout(() => {
            errorMessage.classList.remove('show');
        }, 4000);
    }

    // Check if user is already logged in
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'home.html';
    }
});
