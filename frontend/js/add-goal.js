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

// Goal Form Management
function initializeGoalForm() {
    debugLog('Initializing goal form');
    
    const form = document.getElementById('addGoalForm');
    if (!form) {
        debugLog('Goal form not found');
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
        debugLog('Goal form submitted');
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        try {
            // Disable submit button
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating...';
            
            // Get form data
            const formData = {
                title: document.getElementById('goalTitle').value.trim(),
                description: document.getElementById('goalDescription').value.trim(),
                difficulty: document.getElementById('goalDifficulty').value,
                deadline: document.getElementById('goalDeadline').value
            };
            
            debugLog('Form data collected', formData);
            
            // Validate required fields
            if (!formData.title || !formData.difficulty) {
                throw new Error('Title and difficulty are required');
            }
            
            // Create goal
            debugLog('Creating goal via appDb');
            const result = await appDb.addGoal({
                title: formData.title,
                description: formData.description,
                difficulty: formData.difficulty,
                deadline: formData.deadline || null,
                progress: 0
            });
            
            debugLog('Goal created successfully', result);
            
            // Show success notification
            showNotification('Goal created successfully!', 'success');
            
            // Redirect to goals page after a short delay
            setTimeout(() => {
                debugLog('Redirecting to goals page');
                window.location.href = 'goals.html';
            }, 1500);
            
        } catch (error) {
            debugLog('Error creating goal', error);
            console.error('Error creating goal:', error);
            showNotification('Failed to create goal. Please try again.', 'error');
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
    
    // Add form validation
    const titleInput = document.getElementById('goalTitle');
    const difficultySelect = document.getElementById('goalDifficulty');
    const deadlineInput = document.getElementById('goalDeadline');
    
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
    
    if (deadlineInput) {
        deadlineInput.addEventListener('change', () => {
            debugLog('Deadline changed', deadlineInput.value);
        });
    }
    
    debugLog('Goal form initialization completed');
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
    debugLog('DOM loaded, initializing goal form');
    initializeGoalForm();
});

// Enable debug mode
window.DEBUG_ENABLED = true;
