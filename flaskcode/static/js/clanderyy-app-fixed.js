// 🇹🇳 SMALLDERS - Tunisian Irrigation Management System JavaScript (FIXED)

/* ===== GLOBAL CONFIGURATION ===== */
const CONFIG = {
    API_BASE_URL: '/api',
    REFRESH_INTERVAL: 30000, // 30 seconds
    ANIMATION_DURATION: 300,
    TOAST_DURATION: 5000
};

/* ===== GLOBAL STATE ===== */
let appState = {
    currentUser: null,
    currentPage: 'dashboard',
    connectionStatus: 'disconnected',
    isAuthenticated: false,
    sidebarOpen: true,
    isMobile: window.innerWidth <= 768,
    refreshInterval: null
};

/* ===== UTILITY FUNCTIONS ===== */
const Utils = {
    formatCurrency: (amount) => `${amount.toFixed(2)} TND`,
    formatDate: (date) => new Date(date).toLocaleDateString('en-GB'),
    formatTime: (date) => new Date(date).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit'
    }),
    generateId: () => Math.random().toString(36).substring(2, 11),
    isValidEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    setLocalStorage: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (err) {
            console.error('Failed to save to localStorage:', err);
            return false;
        }
    },
    getLocalStorage: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (err) {
            console.error('Failed to read from localStorage:', err);
            return defaultValue;
        }
    },
    removeLocalStorage: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (err) {
            console.error('Failed to remove from localStorage:', err);
            return false;
        }
    }
};

/* ===== API SERVICE ===== */
const ApiService = {
    async fetchWithAuth(endpoint, options = {}) {
        const token = Utils.getLocalStorage('authToken');
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            }
        };

        const finalOptions = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        };

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, finalOptions);

            if (!response.ok) {
                if (response.status === 401) {
                    Utils.removeLocalStorage('authToken');
                    Utils.removeLocalStorage('currentUser');
                    appState.isAuthenticated = false;
                    showAuthContainer();
                    throw new Error('Authentication required');
                }
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    },

    async login(credentials) {
        return this.fetchWithAuth('/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    },

    async register(userData) {
        return this.fetchWithAuth('/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },

    async testConnection() {
        return this.fetchWithAuth('/test');
    },

    async fetchLatestData() {
        return this.fetchWithAuth('/latest-data');
    },

    async fetchPredictions() {
        return this.fetchWithAuth('/7day-forecast');
    },

    async fetchIrrigationRecommendation() {
        return this.fetchWithAuth('/irrigation');
    }
};

/* ===== AUTHENTICATION MANAGER ===== */
const AuthManager = {
    init() {
        this.setupEventListeners();
        this.checkExistingAuth();
    },

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }
    },

    checkExistingAuth() {
        const token = Utils.getLocalStorage('authToken');
        const user = Utils.getLocalStorage('currentUser');

        if (token && user) {
            appState.isAuthenticated = true;
            appState.currentUser = user;
            this.showMainApp();
        } else {
            this.showAuthContainer();
        }
    },

    async handleLogin(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const credentials = {
            username: formData.get('username'),
            password: formData.get('password')
        };

        try {
            this.showLoading('Signing in...');

            const response = await ApiService.login(credentials);

            if (response.token && response.user) {
                Utils.setLocalStorage('authToken', response.token);
                Utils.setLocalStorage('currentUser', response.user);

                appState.isAuthenticated = true;
                appState.currentUser = response.user;

                this.showMainApp();
                showToast(`🇹🇳 Welcome back, ${response.user.display_name || response.user.username}!`, 'success');
            } else {
                throw new Error(response.message || 'Login failed');
            }
        } catch (error) {
            console.error('🇹🇳 Web login error:', error);
            showToast(error.message || 'Login failed', 'error');
        } finally {
            this.hideLoading();
        }
    },

    async handleSignup(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const userData = {
            email: formData.get('email'),
            username: formData.get('username'),
            password: formData.get('password')
        };

        if (!Utils.isValidEmail(userData.email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        try {
            this.showLoading('Creating account...');

            const response = await ApiService.register(userData);

            if (response.user_id && response.user) {
                showToast('Account created successfully! Please sign in.', 'success');
                showLogin();
            } else {
                throw new Error(response.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Signup error:', error);
            showToast(error.message || 'Registration failed', 'error');
        } finally {
            this.hideLoading();
        }
    },

    showMainApp() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('main-app').classList.remove('hidden');

        const userNameElement = document.getElementById('userName');
        if (userNameElement && appState.currentUser) {
            userNameElement.textContent = appState.currentUser.username || 'User';
        }

        AppManager.init();
    },

    showAuthContainer() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('main-app').classList.add('hidden');
        document.getElementById('auth-container').classList.remove('hidden');
    },

    showLoading(message) {
        console.log('Loading:', message);
    },

    hideLoading() {
        console.log('Loading complete');
    },

    logout() {
        Utils.removeLocalStorage('authToken');
        Utils.removeLocalStorage('currentUser');

        appState.isAuthenticated = false;
        appState.currentUser = null;

        this.showAuthContainer();
        showToast('Logged out successfully', 'info');
    }
};

/* ===== APP MANAGER ===== */
const AppManager = {
    init() {
        console.log('🇹🇳 Initializing SMALLDERS App Manager...');
        this.setupNavigation();
        this.loadDashboard();
        this.startDataRefresh();
    },

    setupNavigation() {
        const navItems = document.querySelectorAll('.sidebar-menu-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                if (page) {
                    this.navigateToPage(page);
                }
            });
        });
    },

    navigateToPage(page) {
        appState.currentPage = page;

        // Update active nav item
        document.querySelectorAll('.sidebar-menu-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-page="${page}"]`)?.classList.add('active');

        // Load page content
        switch (page) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'costs':
                this.loadCostsPage();
                break;
            case 'settings':
                this.loadSettingsPage();
                break;
            default:
                this.loadDashboard();
        }
    },

    loadDashboard() {
        const pageContent = document.getElementById('page-content');
        if (!pageContent) return;

        pageContent.innerHTML = `
            <div class="dashboard-container">
                <div class="dashboard-header">
                    <h1>🇹🇳 Dashboard</h1>
                    <p>Real-time irrigation monitoring from MongoDB</p>
                </div>

                <div class="dashboard-grid">
                    <!-- Current Status Card -->
                    <div class="dashboard-card status-card">
                        <div class="card-header">
                            <h3>Current Status</h3>
                            <div class="status-indicator" id="connection-status">
                                <span class="status-dot"></span>
                                <span class="status-text">Connecting...</span>
                            </div>
                        </div>
                        <div class="card-content">
                            <div class="status-grid">
                                <div class="status-item">
                                    <span class="status-label">Soil Moisture</span>
                                    <span class="status-value" id="current-moisture">--</span>
                                </div>
                                <div class="status-item">
                                    <span class="status-label">Temperature</span>
                                    <span class="status-value" id="current-temperature">--</span>
                                </div>
                                <div class="status-item">
                                    <span class="status-label">Humidity</span>
                                    <span class="status-value" id="current-humidity">--</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Weekly Summary Card -->
                    <div class="dashboard-card summary-card">
                        <div class="card-header">
                            <h3>Weekly Summary</h3>
                            <button class="refresh-btn" onclick="AppManager.refreshData()">
                                <i class="material-icons">refresh</i>
                            </button>
                        </div>
                        <div class="card-content">
                            <div class="summary-grid">
                                <div class="summary-item">
                                    <span class="summary-label">Total Irrigation</span>
                                    <span class="summary-value" id="weekly-irrigation">-- m³</span>
                                </div>
                                <div class="summary-item">
                                    <span class="summary-label">Total Cost</span>
                                    <span class="summary-value" id="weekly-cost">-- TND</span>
                                </div>
                                <div class="summary-item">
                                    <span class="summary-label">CO₂ Impact</span>
                                    <span class="summary-value" id="weekly-co2">-- kg</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 7-Day Forecast Table -->
                <div class="forecast-container">
                    <div class="forecast-header">
                        <h3>7-Day Irrigation Forecast</h3>
                        <span class="data-source" id="data-source">Loading...</span>
                    </div>
                    <div class="table-container">
                        <table class="forecast-table">
                            <thead>
                                <tr>
                                    <th>Day</th>
                                    <th>Date</th>
                                    <th>Irrigation (m³)</th>
                                    <th>Water Cost (TND)</th>
                                    <th>Electricity (TND)</th>
                                    <th>CO₂ (kg)</th>
                                </tr>
                            </thead>
                            <tbody id="forecast-table-body">
                                <tr>
                                    <td colspan="6" style="text-align: center; padding: 40px;">
                                        <i class="material-icons">hourglass_empty</i><br>
                                        Loading real data from MongoDB...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // Load real data immediately
        this.loadRealData();
    },

    async loadRealData() {
        try {
            console.log('🔄 Loading real data from MongoDB...');

            // Update connection status
            this.updateConnectionStatus('connecting');

            // Fetch real 7-day forecast
            const forecastData = await ApiService.fetchPredictions();
            console.log('✅ Real forecast data received:', forecastData);

            // Check if we have real data or error
            if (forecastData.error || forecastData.source?.includes('error')) {
                console.warn('⚠️ No real MongoDB data available:', forecastData.message);
                this.showNoDataMessage('No real MongoDB data available. Please check your sensor connection.');
                this.updateConnectionStatus('disconnected');
                return;
            }

            // Update UI with real data
            this.updateDashboardWithRealData(forecastData);
            this.updateConnectionStatus('connected');

        } catch (error) {
            console.error('❌ Error loading real data:', error);
            this.showErrorMessage('Unable to connect to MongoDB irrigation system');
            this.updateConnectionStatus('disconnected');
        }
    },

    updateDashboardWithRealData(data) {
        console.log('📊 Updating dashboard with real MongoDB data');

        // Update data source indicator
        const dataSourceEl = document.getElementById('data-source');
        if (dataSourceEl) {
            dataSourceEl.textContent = `Source: ${data.source || 'MongoDB Atlas'}`;
            dataSourceEl.style.color = '#34c759';
        }

        // Update weekly summary
        if (data.weekly_totals) {
            const totals = data.weekly_totals;

            const irrigationEl = document.getElementById('weekly-irrigation');
            if (irrigationEl) irrigationEl.textContent = `${totals.totalIrrigation?.toFixed(1) || '0.0'} m³`;

            const costEl = document.getElementById('weekly-cost');
            if (costEl) costEl.textContent = `${totals.totalCost?.toFixed(2) || '0.00'} TND`;

            const co2El = document.getElementById('weekly-co2');
            if (co2El) co2El.textContent = `${totals.totalCO2?.toFixed(2) || '0.00'} kg`;
        }

        // Update forecast table
        if (data.daily_data && data.daily_data.length > 0) {
            this.updateForecastTable(data.daily_data);
        }
    },

    updateForecastTable(dailyData) {
        const tableBody = document.getElementById('forecast-table-body');
        if (!tableBody) return;

        const tableRows = dailyData.map((day, index) => `
            <tr class="${day.isToday ? 'today-row' : ''}">
                <td class="day-cell">${day.day}</td>
                <td class="date-cell">${day.date}</td>
                <td class="irrigation-cell">${day.irrigation_m3?.toFixed(1) || '0.0'} m³</td>
                <td class="water-cost-cell">${day.waterCost?.toFixed(2) || '0.00'} TND</td>
                <td class="electricity-cost-cell">${day.electricityCost?.toFixed(2) || '0.00'} TND</td>
                <td class="co2-cell">${day.co2Impact?.toFixed(2) || '0.00'} kg</td>
            </tr>
        `).join('');

        tableBody.innerHTML = tableRows;
        console.log('✅ Updated forecast table with real data');
    },

    updateConnectionStatus(status) {
        const statusEl = document.getElementById('connection-status');
        if (!statusEl) return;

        const statusDot = statusEl.querySelector('.status-dot');
        const statusText = statusEl.querySelector('.status-text');

        switch (status) {
            case 'connected':
                statusDot.style.backgroundColor = '#34c759';
                statusText.textContent = 'Connected to MongoDB';
                break;
            case 'connecting':
                statusDot.style.backgroundColor = '#ff9500';
                statusText.textContent = 'Connecting...';
                break;
            case 'disconnected':
                statusDot.style.backgroundColor = '#ff3b30';
                statusText.textContent = 'Disconnected';
                break;
        }
    },

    showNoDataMessage(message) {
        const tableBody = document.getElementById('forecast-table-body');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 40px; color: #ff9500;">
                        <i class="material-icons" style="font-size: 24px; margin-bottom: 8px;">info</i><br>
                        ${message || 'No real data available'}<br>
                        <small style="opacity: 0.7;">Please check your MongoDB connection</small>
                    </td>
                </tr>
            `;
        }
    },

    showErrorMessage(message) {
        const tableBody = document.getElementById('forecast-table-body');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 40px; color: #ff3b30;">
                        <i class="material-icons" style="font-size: 24px; margin-bottom: 8px;">error_outline</i><br>
                        ${message || 'Error loading data'}<br>
                        <button onclick="AppManager.refreshData()" style="margin-top: 16px; padding: 8px 16px; background: #007aff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                            Try Again
                        </button>
                    </td>
                </tr>
            `;
        }
    },

    loadCostsPage() {
        const pageContent = document.getElementById('page-content');
        if (!pageContent) return;

        pageContent.innerHTML = `
            <div class="costs-container">
                <div class="costs-header">
                    <h1>💰 Costs & CO₂ Analysis</h1>
                    <p>🇹🇳 Real-time irrigation cost tracking from MongoDB</p>
                </div>

                <div class="costs-grid">
                    <div class="cost-card">
                        <h3>Total Weekly Cost</h3>
                        <div class="cost-value" id="total-weekly-cost">Loading...</div>
                    </div>
                    <div class="cost-card">
                        <h3>CO₂ Emissions</h3>
                        <div class="cost-value" id="total-weekly-co2">Loading...</div>
                    </div>
                    <div class="cost-card">
                        <h3>Water Volume</h3>
                        <div class="cost-value" id="total-weekly-water">Loading...</div>
                    </div>
                </div>

                <div class="cost-table-container">
                    <h3>7-Day Cost Breakdown</h3>
                    <table class="cost-table">
                        <thead>
                            <tr>
                                <th>Day</th>
                                <th>Water Cost (TND)</th>
                                <th>Electricity (TND)</th>
                                <th>CO₂ (kg)</th>
                                <th>Total (TND)</th>
                            </tr>
                        </thead>
                        <tbody id="cost-table-body">
                            <tr>
                                <td colspan="5" style="text-align: center; padding: 40px;">
                                    Loading cost data...
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        this.loadCostData();
    },

    async loadCostData() {
        try {
            const data = await ApiService.fetchPredictions();

            if (data.error || data.source?.includes('error')) {
                this.showCostError('No real cost data available from MongoDB');
                return;
            }

            this.updateCostUI(data);
        } catch (error) {
            console.error('Error loading cost data:', error);
            this.showCostError('Unable to connect to MongoDB');
        }
    },

    updateCostUI(data) {
        // Update summary cards
        if (data.weekly_totals) {
            const totals = data.weekly_totals;

            const totalCostEl = document.getElementById('total-weekly-cost');
            if (totalCostEl) totalCostEl.textContent = `${totals.totalCost?.toFixed(2) || '0.00'} TND`;

            const totalCO2El = document.getElementById('total-weekly-co2');
            if (totalCO2El) totalCO2El.textContent = `${totals.totalCO2?.toFixed(2) || '0.00'} kg`;

            const totalWaterEl = document.getElementById('total-weekly-water');
            if (totalWaterEl) totalWaterEl.textContent = `${totals.totalIrrigation?.toFixed(1) || '0.0'} m³`;
        }

        // Update cost table
        if (data.daily_data) {
            this.updateCostTable(data.daily_data);
        }
    },

    updateCostTable(dailyData) {
        const tableBody = document.getElementById('cost-table-body');
        if (!tableBody) return;

        const tableRows = dailyData.map(day => `
            <tr class="${day.isToday ? 'today-row' : ''}">
                <td>${day.day}</td>
                <td>${day.waterCost?.toFixed(2) || '0.00'} TND</td>
                <td>${day.electricityCost?.toFixed(2) || '0.00'} TND</td>
                <td>${day.co2Impact?.toFixed(2) || '0.00'} kg</td>
                <td><strong>${((day.waterCost || 0) + (day.electricityCost || 0)).toFixed(2)} TND</strong></td>
            </tr>
        `).join('');

        tableBody.innerHTML = tableRows;
    },

    showCostError(message) {
        const tableBody = document.getElementById('cost-table-body');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 40px; color: #ff3b30;">
                        <i class="material-icons">error_outline</i><br>
                        ${message}
                    </td>
                </tr>
            `;
        }
    },

    loadSettingsPage() {
        const pageContent = document.getElementById('page-content');
        if (!pageContent) return;

        pageContent.innerHTML = `
            <div class="settings-container">
                <div class="settings-header">
                    <h1>⚙️ System Settings</h1>
                    <p>🇹🇳 Tunisian Irrigation System Configuration</p>
                </div>

                <div class="settings-grid">
                    <div class="setting-card">
                        <h3>Location</h3>
                        <p>Tunisia 🇹🇳</p>
                    </div>
                    <div class="setting-card">
                        <h3>Timezone</h3>
                        <p>Africa/Tunis</p>
                    </div>
                    <div class="setting-card">
                        <h3>Currency</h3>
                        <p>Tunisian Dinar (TND)</p>
                    </div>
                    <div class="setting-card">
                        <h3>Data Source</h3>
                        <p>MongoDB Atlas</p>
                    </div>
                </div>

                <p style="text-align: center; color: #666; margin: 40px 0;">
                    🚧 Advanced settings panel will be available in the next update.
                </p>
            </div>
        `;
    },

    refreshData() {
        console.log('🔄 Refreshing data...');
        if (appState.currentPage === 'dashboard') {
            this.loadRealData();
        } else if (appState.currentPage === 'costs') {
            this.loadCostData();
        }
    },

    refreshCostsData() {
        console.log('🔄 Refreshing costs data...');
        this.loadCostData();
    },

    exportCostsData() {
        console.log('📊 Exporting costs data...');
        alert('📊 Export functionality will be implemented in next update');
    },

    startDataRefresh() {
        setInterval(() => {
            if (appState.currentPage === 'dashboard') {
                this.loadRealData();
            } else if (appState.currentPage === 'costs') {
                this.loadCostData();
            }
        }, CONFIG.REFRESH_INTERVAL);
    }
};

/* ===== UTILITY FUNCTIONS ===== */

// Show toast notification
function showToast(message, type = 'info') {
    console.log(`Toast [${type}]: ${message}`);

    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        background: ${type === 'success' ? '#34c759' : type === 'error' ? '#ff3b30' : '#007aff'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 300px;
        font-size: 14px;
        font-weight: 500;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.transform = 'translateX(0)';
    }, 10);

    setTimeout(() => {
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, CONFIG.TOAST_DURATION);
}

// Show login form
function showLogin() {
    const loginContainer = document.getElementById('login-container');
    const signupContainer = document.getElementById('signup-container');

    if (loginContainer && signupContainer) {
        loginContainer.classList.remove('hidden');
        signupContainer.classList.add('hidden');
    }
}

// Show signup form
function showSignup() {
    const loginContainer = document.getElementById('login-container');
    const signupContainer = document.getElementById('signup-container');

    if (loginContainer && signupContainer) {
        loginContainer.classList.add('hidden');
        signupContainer.classList.remove('hidden');
    }
}

// Show auth container
function showAuthContainer() {
    AuthManager.showAuthContainer();
}

console.log('🇹🇳 SMALLDERS Application JavaScript loaded (FIXED VERSION)');

/* ===== INITIALIZATION ===== */

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('🇹🇳 Initializing SMALLDERS Application...');

    // Initialize authentication manager
    AuthManager.init();

    // Setup navigation toggle for mobile
    const navToggle = document.getElementById('nav-toggle');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    if (navToggle && sidebar) {
        navToggle.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
            appState.sidebarOpen = !appState.sidebarOpen;

            if (window.innerWidth <= 768) {
                if (sidebarOverlay) {
                    sidebarOverlay.classList.toggle('active');
                }
            }
        });
    }

    // Close sidebar when clicking overlay (mobile)
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('mobile-open');
            sidebarOverlay.classList.remove('active');
            appState.sidebarOpen = false;
        });
    }

    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            AuthManager.logout();
        });
    }

    // Setup auth form toggles
    const showSignupBtn = document.getElementById('showSignup');
    const showLoginBtn = document.getElementById('showLogin');

    if (showSignupBtn) {
        showSignupBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showSignup();
        });
    }

    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showLogin();
        });
    }

    console.log('🇹🇳 SMALLDERS Application initialized successfully');
});
