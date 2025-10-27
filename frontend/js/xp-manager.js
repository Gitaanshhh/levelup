/**
 * XP Manager - Handles experience points, leveling, and reward animations
 */

class XPManager {
    constructor() {
        this.userId = null;
        this.init();
    }

    init() {
        // Get user ID from auth
        const user = window.auth?.currentUser;
        if (user) {
            this.userId = user.id;
        }
    }

    /**
     * Award XP for completing a task
     */
    async awardTaskXP(priority = 5) {
        return this.awardXP('task', { priority });
    }

    /**
     * Award XP for completing a habit
     */
    async awardHabitXP(streak = 1) {
        return this.awardXP('habit', { streak });
    }

    /**
     * Award XP for goal progress
     */
    async awardGoalXP(progress = 100) {
        return this.awardXP('goal', { progress });
    }

    /**
     * Generic XP award function
     */
    async awardXP(type, params) {
        if (!this.userId) {
            console.error('No user ID available for XP award');
            return null;
        }

        try {
            const response = await window.api.rewardUser(this.userId, {
                type,
                ...params
            });

            if (response.reward) {
                // Update user in localStorage
                if (response.user) {
                    localStorage.setItem('currentUser', JSON.stringify(response.user));
                    if (window.auth) {
                        window.auth.currentUser = response.user;
                    }
                }
                
                this.showRewardAnimation(response.reward);
                
                // Update navbar display
                if (typeof updateNavbarUserInfo === 'function') {
                    updateNavbarUserInfo();
                }
                
                // Dispatch custom event for other components
                window.dispatchEvent(new CustomEvent('userDataUpdated', { 
                    detail: response.user 
                }));

                // Check for level up
                if (response.reward.leveled_up) {
                    this.showLevelUpAnimation(response.user.Level);
                }
            }

            return response;
        } catch (error) {
            console.error('Failed to award XP:', error);
            return null;
        }
    }

    /**
     * Show XP gain animation
     */
    showRewardAnimation(reward) {
        const xpGained = reward.xp_gained;
        
        // Create floating XP notification
        const notification = document.createElement('div');
        notification.className = 'xp-notification';
        notification.textContent = `+${xpGained} XP`;
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 1rem 2rem;
            border-radius: 8px;
            font-size: 1.5rem;
            font-weight: bold;
            box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
            z-index: 10000;
            animation: xpFloat 1.5s ease-out forwards;
        `;

        // Add animation keyframes if not already added
        if (!document.querySelector('#xp-animations')) {
            const style = document.createElement('style');
            style.id = 'xp-animations';
            style.textContent = `
                @keyframes xpFloat {
                    0% {
                        opacity: 0;
                        transform: translate(-50%, -50%) scale(0.5);
                    }
                    50% {
                        opacity: 1;
                        transform: translate(-50%, -60%) scale(1.1);
                    }
                    100% {
                        opacity: 0;
                        transform: translate(-50%, -80%) scale(0.8);
                    }
                }
                @keyframes levelUpPulse {
                    0%, 100% {
                        transform: translate(-50%, -50%) scale(1);
                    }
                    50% {
                        transform: translate(-50%, -50%) scale(1.2);
                    }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Remove notification after animation
        setTimeout(() => {
            notification.remove();
        }, 1500);
    }

    /**
     * Show level up celebration
     */
    showLevelUpAnimation(newLevel) {
        const celebration = document.createElement('div');
        celebration.className = 'level-up-celebration';
        celebration.innerHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                color: white;
                padding: 2rem 3rem;
                border-radius: 16px;
                font-size: 2rem;
                font-weight: bold;
                text-align: center;
                box-shadow: 0 8px 32px rgba(245, 87, 108, 0.5);
                z-index: 10001;
                animation: levelUpPulse 0.6s ease-in-out 3;
            ">
                <div style="font-size: 3rem; margin-bottom: 0.5rem;">🎉</div>
                <div>LEVEL UP!</div>
                <div style="font-size: 3rem; margin-top: 0.5rem;">Level ${newLevel}</div>
            </div>
        `;

        document.body.appendChild(celebration);

        // Remove celebration after animation
        setTimeout(() => {
            celebration.remove();
        }, 2000);

        // Play a sound if available
        this.playLevelUpSound();
    }

    /**
     * Play level up sound effect
     */
    playLevelUpSound() {
        try {
            // Simple beep sound using Web Audio API
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 523.25; // C5 note
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Could not play sound:', error);
        }
    }

    /**
     * Calculate XP progress percentage
     */
    calculateProgress(currentXP, level) {
        const xpForNextLevel = level * 100;
        return (currentXP / xpForNextLevel) * 100;
    }
}

// Initialize XP Manager
window.xpManager = new XPManager();
