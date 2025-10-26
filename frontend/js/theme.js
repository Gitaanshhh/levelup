// Theme handling
class ThemeManager {
    constructor() {
        this.themeToggle = document.getElementById('themeToggle');
        this.icon = this.themeToggle.querySelector('.icon');
        this.initialize();
    }

    initialize() {
        // Apply theme immediately before page load to prevent flash
        this.applyTheme(this.getStoredTheme());
        
        // Set up event listeners once DOM is loaded
        document.addEventListener('DOMContentLoaded', () => {
            this.setupEventListeners();
        });
    }

    getStoredTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            return savedTheme;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('theme', theme);
        if (this.icon) {
            this.updateThemeIcon(theme === 'light');
        }
    }

    updateThemeIcon(isLight) {
        this.icon.textContent = isLight ? '🌙' : '☀️';
        // Add a spin animation class
        this.icon.style.transform = `rotate(${isLight ? 360 : 0}deg)`;
    }

    setupEventListeners() {
        // Toggle theme when button is clicked
        this.themeToggle.addEventListener('click', () => {
            const isLight = document.documentElement.dataset.theme === 'light';
            this.applyTheme(isLight ? 'dark' : 'light');
        });

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                this.applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    }
}

// Initialize theme manager
const themeManager = new ThemeManager();

// Add theme transition class to body after page load
document.addEventListener('DOMContentLoaded', () => {
    // Short delay to ensure transitions don't play on page load
    setTimeout(() => {
        document.body.classList.add('theme-transitions');
    }, 100);
});