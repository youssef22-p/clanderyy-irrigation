// 🇹🇳 Clanderyy - Tunisian Irrigation Management System JavaScript

/* ===== GLOBAL CONFIGURATION ===== */
const CONFIG = {
    API_BASE_URL: '/api',
    REFRESH_INTERVAL: 30000, // 30 seconds
    ANIMATION_DURATION: 300,
    TOAST_DURATION: 5000,

    // Tunisian System Specifications
    SYSTEM_SPECS: {
        FIELD_AREA_M2: 10000,             // 1 hectare
        PUMP_POWER_HP: 5,                 // 5 HP pump
        WELL_DEPTH_M: 100,                // 100m depth
        PUMP_EFFICIENCY: 0.7,             // 70% efficiency
        ELECTRICITY_PRICE_TND_KWH: 0.210, // TND per kWh
        WATER_PRICE_TND_M3: 0.200,        // TND per m³
        CO2_EMISSION_KG_KWH: 0.5,         // kg CO₂ per kWh (Tunisia grid)
        POWER_CONSUMPTION_KWH_M3: 0.389   // kWh per m³ (calculated)
    },

    PAGES: {
        DASHBOARD: 'dashboard',
        COSTS: 'costs',
        CO2: 'co2',
        SETTINGS: 'settings'
    },

    CONNECTION_STATUS: {
        CONNECTED: 'connected',
        CONNECTING: 'connecting',
        DISCONNECTED: 'disconnected'
    }
};

/* ===== GLOBAL STATE ===== */
let appState = {
    currentUser: null,
    currentPage: CONFIG.PAGES.DASHBOARD,
    connectionStatus: CONFIG.CONNECTION_STATUS.DISCONNECTED,
    isAuthenticated: false,
    sidebarOpen: true,
    isMobile: window.innerWidth <= 768,
    refreshInterval: null
};

/* ===== UTILITY FUNCTIONS ===== */
const Utils = {
    // Format currency in TND
    formatCurrency: (amount) => `${amount.toFixed(2)} TND`,

    // Format date
    formatDate: (date) => new Date(date).toLocaleDateString('en-GB'),

    // Format time
    formatTime: (date) => new Date(date).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit'
    }),

    // Debounce function
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Generate unique ID
    generateId: () => Math.random().toString(36).substring(2, 11),

    // Validate email
    isValidEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Local storage helpers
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
    // Base fetch function with error handling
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
                    // Token expired or invalid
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

    // Authentication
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

    // Data endpoints
    async testConnection() {
        return this.fetchWithAuth('/test');
    },

    async fetchLatestData() {
        return this.fetchWithAuth('/latest-data');
    },

    async fetchPredictions() {
        // Use unified endpoint that returns real MongoDB + LSTM data (auto-detects web)
        return this.fetchWithAuth('/7day-forecast');
    },

    async fetchIrrigationRecommendation() {
        return this.fetchWithAuth('/irrigation');
    },

    async fetchAllData() {
        try {
            const [latestData, predictions, irrigation] = await Promise.allSettled([
                this.fetchLatestData(),
                this.fetchPredictions(),
                this.fetchIrrigationRecommendation()
            ]);

            const result = {
                latestData: latestData.status === 'fulfilled' ? latestData.value : null,
                predictions: predictions.status === 'fulfilled' ? predictions.value : null,
                irrigation: irrigation.status === 'fulfilled' ? irrigation.value : null,
                errors: []
            };

            // Collect errors
            if (latestData.status === 'rejected') {
                result.errors.push(`Latest data: ${latestData.reason.message}`);
            }
            if (predictions.status === 'rejected') {
                result.errors.push(`Predictions: ${predictions.reason.message}`);
            }
            if (irrigation.status === 'rejected') {
                result.errors.push(`Irrigation: ${irrigation.reason.message}`);
            }

            return result;
        } catch (error) {
            console.error('Failed to fetch all data:', error);
            throw error;
        }
    }
};

/* ===== AUTHENTICATION MANAGER ===== */
const AuthManager = {
    // Initialize authentication
    init() {
        this.setupEventListeners();
        this.checkExistingAuth();
    },

    // Setup form event listeners
    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Signup form
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }
    },

    // Check for existing authentication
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

    // Handle login form submission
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

            // Check if login was successful
            if (response.token && response.user) {
                // Store authentication data
                Utils.setLocalStorage('authToken', response.token);
                Utils.setLocalStorage('currentUser', response.user);
                Utils.setLocalStorage('sessionInfo', response.session);
                Utils.setLocalStorage('loginPlatform', 'web');
                Utils.setLocalStorage('loginTime', new Date().toISOString());

                appState.isAuthenticated = true;
                appState.currentUser = response.user;
                appState.sessionInfo = response.session;

                this.showMainApp();
                showToast(`🇹🇳 Welcome back, ${response.user.display_name || response.user.username}!`, 'success');

                console.log('🇹🇳 Web login successful:', response.user.username);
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

    // Handle signup form submission
    async handleSignup(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const userData = {
            email: formData.get('email'),
            username: formData.get('username'),
            password: formData.get('password')
        };

        // Validate email
        if (!Utils.isValidEmail(userData.email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        try {
            this.showLoading('Creating account...');

            const response = await ApiService.register(userData);

            // Check if registration was successful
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

    // Show main application
    showMainApp() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('main-app').classList.remove('hidden');

        // Update user display
        const userNameElement = document.getElementById('userName');
        if (userNameElement && appState.currentUser) {
            userNameElement.textContent = appState.currentUser.username || 'User';
        }

        // Initialize main app
        AppManager.init();
    },

    // Show authentication container
    showAuthContainer() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('main-app').classList.add('hidden');
        document.getElementById('auth-container').classList.remove('hidden');
    },

    // Show loading state
    showLoading(message) {
        console.log('Loading:', message);
    },

    // Hide loading state
    hideLoading() {
        console.log('Loading complete');
    },

    // Logout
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
    // Initialize the main application
    init() {
        console.log('🇹🇳 Initializing Clanderyy App Manager...');
        this.setupNavigation();
        this.loadDashboard();
        this.startDataRefresh();
    },

    // Setup sidebar navigation
    setupNavigation() {
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });
    },

    // Navigate to a specific page
    navigateToPage(page) {
        console.log(`🇹🇳 Navigating to page: ${page}`);

        // Update active menu item
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-page="${page}"]`).classList.add('active');

        // Update page title
        const pageTitle = document.getElementById('page-title');
        const pageTitles = {
            dashboard: 'Dashboard',
            costs: 'Costs & CO₂',
            settings: 'Settings'
        };
        pageTitle.textContent = pageTitles[page] || 'Dashboard';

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

        // Update app state
        appState.currentPage = page;
    },

    // Load modern dashboard content with mobile-inspired design
    loadDashboard() {
        const pageContent = document.getElementById('page-content');
        pageContent.innerHTML = `
            <div class="modern-dashboard">
                <!-- Modern Header with Gradient -->
                <div class="dashboard-header-modern">
                    <div class="header-gradient">
                        <div class="header-content">
                            <div class="header-left">
                                <div class="header-icon">
                                    <i class="material-icons">dashboard</i>
                                </div>
                                <div class="header-text">
                                    <h1>Dashboard</h1>
                                    <p>🇹🇳 Real-time irrigation monitoring</p>
                                </div>
                            </div>
                            <div class="header-right">
                                <div class="refresh-button" onclick="AppManager.refreshData()">
                                    <i class="material-icons">refresh</i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Modern Environmental Cards Grid -->
                <div class="env-cards-modern">
                    <div class="env-card-modern temperature">
                        <div class="card-gradient">
                            <div class="card-header">
                                <i class="material-icons">thermostat</i>
                                <div class="card-badge">°C</div>
                            </div>
                            <div class="card-value" id="current-temperature">Loading...</div>
                            <div class="card-label">Temperature</div>
                            <div class="card-trend">
                                <i class="material-icons">trending_up</i>
                                <span>+2.3°</span>
                            </div>
                        </div>
                    </div>

                    <div class="env-card-modern humidity">
                        <div class="card-gradient">
                            <div class="card-header">
                                <i class="material-icons">water_drop</i>
                                <div class="card-badge">%</div>
                            </div>
                            <div class="card-value" id="current-humidity">Loading...</div>
                            <div class="card-label">Humidity</div>
                            <div class="card-trend">
                                <i class="material-icons">trending_down</i>
                                <span>-1.2%</span>
                            </div>
                        </div>
                    </div>

                    <div class="env-card-modern soil-moisture">
                        <div class="card-gradient">
                            <div class="card-header">
                                <i class="material-icons">grass</i>
                                <div class="card-badge">%</div>
                            </div>
                            <div class="card-value" id="current-soil-moisture">Loading...</div>
                            <div class="card-label">Soil Moisture</div>
                            <div class="card-trend">
                                <i class="material-icons">trending_up</i>
                                <span>+0.8%</span>
                            </div>
                        </div>
                    </div>

                    <div class="env-card-modern irrigation">
                        <div class="card-gradient">
                            <div class="card-header">
                                <i class="material-icons">water</i>
                                <div class="card-badge">m³</div>
                            </div>
                            <div class="card-value" id="weekly-irrigation">Loading...</div>
                            <div class="card-label">Weekly Total</div>
                            <div class="card-trend">
                                <i class="material-icons">trending_up</i>
                                <span>+12%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Modern 7-Day Forecast Section -->
                <div class="forecast-section-modern">
                    <div class="section-header">
                        <div class="section-title">
                            <i class="material-icons">calendar_view_week</i>
                            <h2>7-Day Irrigation Forecast</h2>
                        </div>
                        <div class="view-all-button">
                            <span>View All</span>
                            <i class="material-icons">chevron_right</i>
                        </div>
                    </div>

                    <div class="forecast-cards-container">
                        <div class="forecast-cards-scroll" id="forecast-cards">
                            <!-- Forecast cards will be loaded here -->
                            <div class="loading-forecast">
                                <i class="material-icons">hourglass_empty</i>
                                <p>Loading forecast data...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Load dashboard data
        this.refreshData();
    },



    // Load modern costs page with mobile-inspired design
    loadCostsPage() {
        const pageContent = document.getElementById('page-content');
        pageContent.innerHTML = `
            <div class="modern-costs">
                <!-- Modern Header with Gradient -->
                <div class="costs-header-modern">
                    <div class="header-gradient-costs">
                        <div class="header-content">
                            <div class="header-left">
                                <div class="header-icon">
                                    <i class="material-icons">analytics</i>
                                </div>
                                <div class="header-text">
                                    <h1>Financial Analytics</h1>
                                    <p>🇹🇳 Smart cost management</p>
                                </div>
                            </div>
                            <div class="header-right">
                                <div class="export-button">
                                    <i class="material-icons">download</i>
                                    <span>Export</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Modern Overview Cards -->
                <div class="overview-cards-modern">
                    <div class="overview-card-modern total-cost">
                        <div class="card-gradient">
                            <div class="card-header">
                                <i class="material-icons">attach_money</i>
                                <div class="card-badge">TND</div>
                            </div>
                            <div class="card-value" id="total-weekly-cost">Loading...</div>
                            <div class="card-label">Total Cost</div>
                            <div class="card-trend">
                                <i class="material-icons">trending_up</i>
                                <span>+12.5%</span>
                            </div>
                        </div>
                    </div>

                    <div class="overview-card-modern co2-impact">
                        <div class="card-gradient">
                            <div class="card-header">
                                <i class="material-icons">eco</i>
                                <div class="card-badge">kg</div>
                            </div>
                            <div class="card-value" id="total-weekly-co2">Loading...</div>
                            <div class="card-label">CO₂ Emissions</div>
                            <div class="card-trend">
                                <i class="material-icons">trending_down</i>
                                <span>-8.2%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tunisian Rates Section -->
                <div class="rates-section-modern">
                    <div class="section-header">
                        <h2>🇹🇳 Tunisian Irrigation Rates</h2>
                    </div>
                    <div class="rates-grid-modern">
                        <div class="rate-card-modern electricity">
                            <div class="rate-icon">⚡</div>
                            <div class="rate-content">
                                <div class="rate-title">Electricity</div>
                                <div class="rate-value">0.210</div>
                                <div class="rate-unit">TND per kWh</div>
                                <div class="rate-description">Tunisian electricity tariff</div>
                            </div>
                        </div>

                        <div class="rate-card-modern water">
                            <div class="rate-icon">🌊</div>
                            <div class="rate-content">
                                <div class="rate-title">Water</div>
                                <div class="rate-value">0.200</div>
                                <div class="rate-unit">TND per m³</div>
                                <div class="rate-description">Agricultural water cost</div>
                            </div>
                        </div>

                        <div class="rate-card-modern co2">
                            <div class="rate-icon">🌱</div>
                            <div class="rate-content">
                                <div class="rate-title">CO₂ Emission</div>
                                <div class="rate-value">0.500</div>
                                <div class="rate-unit">kg CO₂ per kWh</div>
                                <div class="rate-description">Tunisia grid emission factor</div>
                            </div>
                        </div>

                        <div class="rate-card-modern power">
                            <div class="rate-icon">🏭</div>
                            <div class="rate-content">
                                <div class="rate-title">Power Consumption</div>
                                <div class="rate-value">0.389</div>
                                <div class="rate-unit">kWh per m³</div>
                                <div class="rate-description">5HP pump efficiency</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Modern 7-Day Cost Analysis -->
                <div class="cost-analysis-section-modern">
                    <div class="section-header">
                        <h2>📊 7-Day Cost Analysis</h2>
                        <div class="refresh-button" onclick="AppManager.loadRealCostsData()">
                            <i class="material-icons">refresh</i>
                        </div>
                    </div>

                    <div class="cost-cards-container">
                        <div class="cost-cards-scroll" id="cost-cards">
                            <!-- Cost cards will be loaded here -->
                            <div class="loading-costs">
                                <i class="material-icons">hourglass_empty</i>
                                <p>Loading cost data...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Load real costs data immediately
        this.loadRealCostsData();
    },

    // Load REAL costs data from MongoDB + LSTM
    async loadRealCostsData() {
        try {
            console.log('🔄 Loading REAL costs data from MongoDB + LSTM...');

            const response = await fetch('/api/7day-forecast');
            if (!response.ok) {
                throw new Error(`API failed: ${response.status}`);
            }

            const realData = await response.json();

            // Validate real data
            if (!realData.daily_data || realData.daily_data.length === 0) {
                throw new Error('No real daily data available');
            }

            console.log('✅ REAL costs data received:', {
                source: realData.source,
                dailyCount: realData.daily_data.length,
                totalCost: realData.weekly_totals?.totalCost || 0
            });

            // Update UI with real data
            this.updateCostTable(realData.daily_data);

        } catch (error) {
            console.error('❌ Error loading real costs data:', error);
            this.showCostsError(error.message);
        }
    },

    // Update modern cost cards with real daily data
    updateCostTable(dailyData) {
        // Update overview cards
        const totalCost = dailyData.reduce((sum, day) => sum + (day.waterCost || 0) + (day.electricityCost || 0), 0);
        const totalCO2 = dailyData.reduce((sum, day) => sum + (day.co2Impact || 0), 0);

        const totalCostElement = document.getElementById('total-weekly-cost');
        const totalCO2Element = document.getElementById('total-weekly-co2');

        if (totalCostElement) totalCostElement.textContent = totalCost.toFixed(2);
        if (totalCO2Element) totalCO2Element.textContent = totalCO2.toFixed(1);

        // Update cost cards
        const costCardsContainer = document.getElementById('cost-cards');
        if (!costCardsContainer) return;

        const costCards = dailyData.map(day => `
            <div class="cost-card-modern ${day.isToday ? 'today-card' : ''}">
                <div class="cost-card-header">
                    <div class="cost-day">${day.day}</div>
                    <div class="cost-date">${day.date}</div>
                    ${day.isToday ? '<div class="today-badge">Today</div>' : ''}
                </div>

                <div class="cost-metrics">
                    <div class="cost-metric water">
                        <i class="material-icons">water_drop</i>
                        <div class="metric-value">${(day.waterCost || 0).toFixed(2)}</div>
                        <div class="metric-label">Water TND</div>
                    </div>

                    <div class="cost-metric electricity">
                        <i class="material-icons">flash_on</i>
                        <div class="metric-value">${(day.electricityCost || 0).toFixed(2)}</div>
                        <div class="metric-label">Electricity TND</div>
                    </div>

                    <div class="cost-metric co2">
                        <i class="material-icons">eco</i>
                        <div class="metric-value">${(day.co2Impact || 0).toFixed(2)}</div>
                        <div class="metric-label">CO₂ kg</div>
                    </div>
                </div>

                <div class="total-cost-section">
                    <div class="total-cost-label">Total</div>
                    <div class="total-cost-value">${((day.waterCost || 0) + (day.electricityCost || 0)).toFixed(2)} TND</div>
                </div>
            </div>
        `).join('');

        costCardsContainer.innerHTML = costCards;
        console.log('✅ Updated modern cost cards with REAL data');
    },

    // Show error when real data unavailable
    showCostsError(message) {
        console.error('❌ Costs page error:', message);

        const tableBody = document.getElementById('cost-table-body');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 40px; color: #ff3b30;">
                        <i class="material-icons" style="font-size: 24px; margin-bottom: 8px;">error_outline</i><br>
                        Unable to load real cost data<br>
                        <small style="opacity: 0.7;">${message}</small><br>
                        <button onclick="AppManager.loadRealCostsData()" style="margin-top: 16px; padding: 8px 16px; background: #007aff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                            Try Again
                        </button>
                    </td>
                </tr>
            `;
        }
    },

    // Load settings page
    loadSettingsPage() {
        const pageContent = document.getElementById('page-content');
        pageContent.innerHTML = `
            <div class="dashboard-container">
                <div class="weekly-summary">
                    <div class="summary-header">
                        <i class="material-icons">settings</i>
                        <h2>⚙️ System Settings</h2>
                    </div>

                    <div class="cost-breakdown">
                        <h3>🇹🇳 Current Configuration</h3>
                        <div class="cost-breakdown-grid">
                            <div class="cost-breakdown-item">
                                <strong>Location:</strong> Tunisia 🇹🇳
                            </div>
                            <div class="cost-breakdown-item">
                                <strong>Timezone:</strong> Africa/Tunis
                            </div>
                            <div class="cost-breakdown-item">
                                <strong>Currency:</strong> Tunisian Dinar (TND)
                            </div>
                            <div class="cost-breakdown-item">
                                <strong>Language:</strong> English/Arabic
                            </div>
                        </div>
                    </div>

                    <p style="text-align: center; color: #666; margin: 20px 0;">
                        🚧 Advanced settings panel will be available in the next update.<br>
                        This will include pump configuration, cost settings, and notifications.
                    </p>
                </div>
            </div>
        `;
    },

    // Refresh all data
    async refreshData() {
        console.log('🇹🇳 Refreshing dashboard data...');

        try {
            // Update connection status
            this.updateConnectionStatus('connecting');

            // Try to fetch real data first
            let data;
            try {
                data = await ApiService.fetchAllData();

                if (data.errors && data.errors.length > 0) {
                    console.warn('Some data failed to load:', data.errors);
                    this.updateConnectionStatus('disconnected');
                } else {
                    this.updateConnectionStatus('connected');
                }
            } catch (apiError) {
                console.error('❌ API failed:', apiError);
                data = this.showApiError();
                this.updateConnectionStatus('disconnected');
            }

            // Update dashboard with data
            this.updateDashboardData(data);

        } catch (error) {
            console.error('Failed to refresh data:', error);
            this.updateConnectionStatus('disconnected');
        }
    },

    // Show API error
    showApiError() {
        console.error('❌ API connection failed');

        const errorData = {
            error: 'api_connection_failed',
            message: 'Unable to connect to irrigation system',
            irrigation: null,
            latestData: null,
            errors: ['API connection failed - Please check your connection']
        };

        console.log('❌ API Error:', errorData);
        return errorData;
    },

    // Update connection status
    updateConnectionStatus(status) {
        const statusElement = document.getElementById('connection-status');
        if (!statusElement) return;

        const statusText = statusElement.querySelector('span');
        const statusIcon = statusElement.querySelector('i');

        statusElement.className = `connection-status ${status}`;

        switch (status) {
            case 'connected':
                statusText.textContent = 'Connected';
                statusIcon.textContent = 'wifi';
                break;
            case 'connecting':
                statusText.textContent = 'Connecting...';
                statusIcon.textContent = 'wifi_tethering';
                break;
            case 'disconnected':
                statusText.textContent = 'Disconnected';
                statusIcon.textContent = 'wifi_off';
                break;
        }
    },

    // Update dashboard with fetched data
    updateDashboardData(data) {
        console.log('🇹🇳 Updating dashboard with data:', data);

        // Update weekly irrigation table
        this.updateWeeklyIrrigationTable(data);
    },

    // Update modern dashboard with forecast cards
    async updateWeeklyIrrigationTable(data) {
        try {
            console.log('🔄 Fetching REAL 7-day data for modern dashboard...');

            // Fetch REAL data from unified API
            const response = await fetch('/api/7day-forecast');
            if (!response.ok) {
                throw new Error(`API failed: ${response.status}`);
            }

            const realData = await response.json();

            // Validate real data
            if (!realData.daily_data || realData.daily_data.length === 0) {
                throw new Error('No real daily data available');
            }

            console.log('✅ REAL 7-day data received for modern dashboard:', {
                source: realData.source,
                dailyCount: realData.daily_data.length,
                totalIrrigation: realData.weekly_totals?.totalIrrigation || 0
            });

            // Update environmental cards
            const latestDay = realData.daily_data[0];
            this.updateEnvironmentalCards(latestDay, realData.weekly_totals);

            // Update forecast cards
            this.updateForecastCards(realData.daily_data);

        } catch (error) {
            console.error('❌ Error loading real data for modern dashboard:', error);
            this.showDashboardError(error.message);
        }
    },

    // Update environmental cards with real data
    updateEnvironmentalCards(latestDay, weeklyTotals) {
        const temperatureElement = document.getElementById('current-temperature');
        const humidityElement = document.getElementById('current-humidity');
        const soilMoistureElement = document.getElementById('current-soil-moisture');
        const weeklyIrrigationElement = document.getElementById('weekly-irrigation');

        if (temperatureElement && latestDay.temperature) {
            temperatureElement.textContent = `${latestDay.temperature.toFixed(1)}`;
        }
        if (humidityElement && latestDay.humidity) {
            humidityElement.textContent = `${latestDay.humidity.toFixed(1)}`;
        }
        if (soilMoistureElement && (latestDay.soil_moisture || latestDay.soilMoisture)) {
            soilMoistureElement.textContent = `${(latestDay.soil_moisture || latestDay.soilMoisture).toFixed(1)}`;
        }
        if (weeklyIrrigationElement && weeklyTotals?.totalIrrigation) {
            weeklyIrrigationElement.textContent = `${weeklyTotals.totalIrrigation.toFixed(1)}`;
        }
    },

    // Update forecast cards with real data
    updateForecastCards(dailyData) {
        const forecastCardsContainer = document.getElementById('forecast-cards');
        if (!forecastCardsContainer) return;

        const forecastCards = dailyData.map(day => {
            const soilMoisture = day.soil_moisture || day.soilMoisture || 60;
            const moistureStatus = soilMoisture > 60 ? 'good' : soilMoisture > 40 ? 'medium' : 'low';
            const needsIrrigation = day.irrigation > 0;

            return `
                <div class="forecast-card-modern ${day.isToday ? 'today-forecast' : ''}">
                    <div class="forecast-card-header">
                        <div class="forecast-day">${day.day}</div>
                        <div class="forecast-date">${day.date}</div>
                        ${day.isToday ? '<div class="today-badge">Today</div>' : ''}
                    </div>

                    <div class="forecast-weather">
                        <i class="material-icons">${needsIrrigation ? 'water_drop' : 'water_drop_outlined'}</i>
                    </div>

                    <div class="forecast-details">
                        <div class="forecast-detail">
                            <i class="material-icons">water_drop</i>
                            <span>${(day.humidity || 70).toFixed(1)}%</span>
                        </div>
                        <div class="forecast-detail">
                            <i class="material-icons">grass</i>
                            <span>${soilMoisture.toFixed(1)}%</span>
                        </div>
                        <div class="forecast-detail">
                            <i class="material-icons">water</i>
                            <span>${day.irrigation.toFixed(1)}m³</span>
                        </div>
                    </div>

                    <div class="irrigation-status ${moistureStatus}">
                        <span>${needsIrrigation ? 'Irrigation' : 'No Irrigation'}</span>
                    </div>

                    <div class="moisture-indicator ${moistureStatus}"></div>
                </div>
            `;
        }).join('');

        forecastCardsContainer.innerHTML = forecastCards;
        console.log('✅ Updated modern forecast cards with REAL data');
    },

    // Show dashboard error
    showDashboardError(message) {
        const forecastCardsContainer = document.getElementById('forecast-cards');
        if (forecastCardsContainer) {
            forecastCardsContainer.innerHTML = `
                <div class="error-message">
                    <i class="material-icons">error_outline</i>
                    <p>Unable to load real irrigation data</p>
                    <small>${message}</small>
                    <button onclick="AppManager.refreshData()">Try Again</button>
                </div>
            `;
        }
    },

    // Start automatic data refresh
    startDataRefresh() {
        // Refresh every 30 seconds
        setInterval(() => {
            if (appState.currentPage === 'dashboard') {
                this.refreshData();
            } else if (appState.currentPage === 'costs') {
                this.loadRealCostsData();
            }
        }, CONFIG.REFRESH_INTERVAL);
    }
};

/* ===== GLOBAL FUNCTIONS ===== */
// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        background: ${type === 'success' ? '#34c759' : type === 'error' ? '#ff3b30' : '#007aff'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;

    document.body.appendChild(toast);

    // Animate in
    setTimeout(() => {
        toast.style.transform = 'translateX(0)';
    }, 100);

    // Remove after delay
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
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
}

// Show signup form
function showSignup() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');

    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('sidebar-collapsed');

    appState.sidebarOpen = !sidebar.classList.contains('collapsed');
}

// Logout function
function logout() {
    AuthManager.logout();
}

// Global function for refreshing cost data
function refreshCostData() {
    if (appState.currentPage === 'costs') {
        AppManager.loadRealCostsData();
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🇹🇳 Clanderyy Web App Starting...');

    // Initialize authentication
    AuthManager.init();

    // Handle responsive design
    function handleResize() {
        appState.isMobile = window.innerWidth <= 768;

        if (appState.isMobile && appState.sidebarOpen) {
            toggleSidebar();
        }
    }

    window.addEventListener('resize', Utils.debounce(handleResize, 250));
    handleResize();
});
