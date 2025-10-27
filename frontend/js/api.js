// API Configuration
const API_CONFIG = {
    BASE_URL: 'http://127.0.0.1:8000',
    ENDPOINTS: {
        TASKS: '/tasks',
        GOALS: '/goals',
        HABITS: '/habits',
        RESET: '/api/reset',
        AUTH: '/auth'
    }
};

// API Service - handles all backend communication
class ApiService {
    constructor() {
        this.baseUrl = API_CONFIG.BASE_URL;
    }

    async request(endpoint, method = 'GET', data = null) {
        try {
            const options = {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
            };

            if (data && method !== 'GET') {
                options.body = JSON.stringify(data);
            }

            const response = await fetch(`${this.baseUrl}${endpoint}`, options);
            
            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Tasks API
    async getTasks() {
        return this.request(API_CONFIG.ENDPOINTS.TASKS);
    }

    async getTask(id) {
        return this.request(`${API_CONFIG.ENDPOINTS.TASKS}/${id}`);
    }

    async createTask(taskData) {
        return this.request(API_CONFIG.ENDPOINTS.TASKS, 'POST', taskData);
    }

    async updateTask(id, taskData) {
        return this.request(`${API_CONFIG.ENDPOINTS.TASKS}/${id}`, 'PUT', taskData);
    }

    async deleteTask(id) {
        return this.request(`${API_CONFIG.ENDPOINTS.TASKS}/${id}`, 'DELETE');
    }

    // Goals API
    async getGoals() {
        return this.request(API_CONFIG.ENDPOINTS.GOALS);
    }

    async getGoal(id) {
        return this.request(`${API_CONFIG.ENDPOINTS.GOALS}/${id}`);
    }

    async createGoal(goalData) {
        return this.request(API_CONFIG.ENDPOINTS.GOALS, 'POST', goalData);
    }

    async updateGoal(id, goalData) {
        return this.request(`${API_CONFIG.ENDPOINTS.GOALS}/${id}`, 'PUT', goalData);
    }

    async deleteGoal(id) {
        return this.request(`${API_CONFIG.ENDPOINTS.GOALS}/${id}`, 'DELETE');
    }

    // Habits API
    async getHabits() {
        return this.request(API_CONFIG.ENDPOINTS.HABITS);
    }

    async getHabit(id) {
        return this.request(`${API_CONFIG.ENDPOINTS.HABITS}/${id}`);
    }

    async createHabit(habitData) {
        return this.request(API_CONFIG.ENDPOINTS.HABITS, 'POST', habitData);
    }

    async updateHabit(id, habitData) {
        return this.request(`${API_CONFIG.ENDPOINTS.HABITS}/${id}`, 'PUT', habitData);
    }

    async deleteHabit(id) {
        return this.request(`${API_CONFIG.ENDPOINTS.HABITS}/${id}`, 'DELETE');
    }

    // Auth API
    async login(email, password) {
        return this.request(`${API_CONFIG.ENDPOINTS.AUTH}/login`, 'POST', { email, password });
    }

    async register(userData) {
        return this.request(`${API_CONFIG.ENDPOINTS.AUTH}/register`, 'POST', userData);
    }

    async getUser(userId) {
        return this.request(`${API_CONFIG.ENDPOINTS.AUTH}/user/${userId}`);
    }

    async updateUser(userId, userData) {
        return this.request(`${API_CONFIG.ENDPOINTS.AUTH}/user/${userId}`, 'PUT', userData);
    }

    async rewardUser(userId, rewardData) {
        return this.request(`${API_CONFIG.ENDPOINTS.AUTH}/user/${userId}/reward`, 'POST', rewardData);
    }

    // Reset API
    async resetDatabase() {
        return this.request(API_CONFIG.ENDPOINTS.RESET, 'POST');
    }
}

// Create singleton instance
const api = new ApiService();

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.api = api;
    window.API_CONFIG = API_CONFIG;
}
