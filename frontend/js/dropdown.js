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

// Dropdown Management
function initializeDropdown() {
    debugLog('Initializing dropdown functionality');
    
    const addButton = document.getElementById('addButton');
    const dropdown = document.getElementById('addDropdown');
    
    if (!addButton || !dropdown) {
        debugLog('Add button or dropdown not found, skipping dropdown initialization');
        return;
    }
    
    let isOpen = false;
    
    // Toggle dropdown on button click
    addButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        debugLog('Add button clicked, toggling dropdown', { isOpen });
        
        isOpen = !isOpen;
        
        if (isOpen) {
            addButton.classList.add('active');
            dropdown.classList.add('show');
            debugLog('Dropdown opened');
        } else {
            addButton.classList.remove('active');
            dropdown.classList.remove('show');
            debugLog('Dropdown closed');
        }
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (isOpen && !addButton.contains(e.target) && !dropdown.contains(e.target)) {
            debugLog('Clicking outside dropdown, closing it');
            isOpen = false;
            addButton.classList.remove('active');
            dropdown.classList.remove('show');
        }
    });
    
    // Close dropdown on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) {
            debugLog('Escape key pressed, closing dropdown');
            isOpen = false;
            addButton.classList.remove('active');
            dropdown.classList.remove('show');
        }
    });
    
    // Add hover effects to dropdown items
    const dropdownItems = dropdown.querySelectorAll('.dropdown-item');
    dropdownItems.forEach((item, index) => {
        item.addEventListener('mouseenter', () => {
            debugLog(`Hovering over dropdown item ${index + 1}`);
        });
        
        item.addEventListener('click', (e) => {
            debugLog(`Clicked dropdown item: ${item.textContent.trim()}`);
            // Let the link navigate naturally
        });
    });
    
    debugLog('Dropdown initialization completed');
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    debugLog('DOM loaded, initializing dropdown');
    initializeDropdown();
});

// Enable debug mode (can be toggled in console)
window.DEBUG_ENABLED = true;
