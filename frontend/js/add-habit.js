// Debug logging utility
function debugLog(message, data = null) {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `[${timestamp}] ${message}`;
    console.log(logMessage, data || '');
    
    // Show debug log in UI if enabled
    if (window.DEBUG_ENABLED) {
        showDebugLog(logMessage);
    }
}

// Debug log display
function showDebugLog(message) {
    let debugElement = document.getElementById('debug-log');
    if (!debugElement) {
        debugElement = document.createElement('div');
        debugElement.id = 'debug-log';
        debugElement.className = 'debug-log';
        document.body.appendChild(debugElement);
    }
    
    debugElement.innerHTML += message + '<br>';
    debugElement.scrollTop = debugElement.scrollHeight;
    debugElement.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        debugElement.classList.remove('show');
    }, 5000);
}

// Habit Form Management
function initializeHabitForm() {
    debugLog('Initializing habit form');
    
    const form = document.getElementById('addHabitForm');
    if (!form) {
        debugLog('Habit form not found');
        return;
    }
    
    // Get appDb instance
    const appDb = window.notesManager || (window.notesManager = new NotesManager());
    if (!appDb) {
        debugLog('AppDb not available');
        return;
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        debugLog('Habit form submitted');
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        try {
            // Disable submit button
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating...';
            
            // Get form data
            const formData = {
                title: document.getElementById('habitTitle').value.trim(),
                description: document.getElementById('habitDescription').value.trim(),
                difficulty: document.getElementById('habitDifficulty').value,
                frequency: parseInt(document.getElementById('habitFrequency').value) || 1
            };
            
            debugLog('Form data collected', formData);
            
            // Validate required fields
            if (!formData.title || !formData.difficulty) {
                throw new Error('Title and difficulty are required');
            }
            
            if (formData.frequency < 1) {
                throw new Error('Daily target must be at least 1');
            }
            
            // Create habit
            debugLog('Creating habit via appDb');
            const result = await appDb.addHabit({
                title: formData.title,
                description: formData.description,
                difficulty: formData.difficulty,
                daily_target: formData.frequency,
                progress: 0
            });
            
            debugLog('Habit created successfully', result);
            
            // Show success notification
            showNotification('Habit created successfully!', 'success');
            
            // Redirect to habits page after a short delay
            setTimeout(() => {
                debugLog('Redirecting to habits page');
                window.location.href = 'habits.html';
            }, 1500);
            
        } catch (error) {
            debugLog('Error creating habit', error);
            console.error('Error creating habit:', error);
            showNotification('Failed to create habit. Please try again.', 'error');
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
    
    // Add form validation
    const titleInput = document.getElementById('habitTitle');
    const difficultySelect = document.getElementById('habitDifficulty');
    const frequencyInput = document.getElementById('habitFrequency');
    
    if (titleInput) {
        titleInput.addEventListener('input', () => {
            debugLog('Title input changed', titleInput.value);
        });
    }
    
    if (difficultySelect) {
        difficultySelect.addEventListener('change', () => {
            debugLog('Difficulty changed', difficultySelect.value);
        });
    }
    
    if (frequencyInput) {
        frequencyInput.addEventListener('input', () => {
            debugLog('Frequency changed', frequencyInput.value);
        });
    }
    
    debugLog('Habit form initialization completed');
}

// Notification system
function showNotification(message, type = 'info') {
    debugLog(`Showing notification: ${message} (${type})`);
    
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '500',
        zIndex: '10000',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease',
        maxWidth: '300px',
        wordWrap: 'break-word'
    });
    
    // Set background color based on type
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    debugLog('DOM loaded, initializing habit form');
    initializeHabitForm();
});

// Enable debug mode
window.DEBUG_ENABLED = true;
