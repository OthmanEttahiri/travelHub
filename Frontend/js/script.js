class ToastManager {
    constructor() {
        this.container = null;
        this.toasts = [];
        this.init();
    }

    init() {
        if (!document.querySelector('.toast-container')) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.querySelector('.toast-container');
        }
    }

    show(options) {
        const { type = 'info', title = '', message = '', duration = 5000, closable = true } = options;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            ${this.getIcon(type)}
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                ${message ? `<div class="toast-message">${message}</div>` : ''}
            </div>
            ${closable ? `
                <button class="toast-close" onclick="toastManager.remove(this.parentElement)">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
                    </svg>
                </button>
            ` : ''}
        `;
        if (duration > 0) {
            const progress = document.createElement('div');
            progress.className = 'toast-progress';
            progress.style.animationDuration = `${duration}ms`;
            toast.appendChild(progress);
        }
        this.container.appendChild(toast);
        this.toasts.push(toast);
        if (duration > 0) setTimeout(() => this.remove(toast), duration);
        return toast;
    }

    getIcon(type) {
        const icons = {
            success: `<div class="toast-icon"><svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg></div>`,
            error: `<div class="toast-icon"><svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg></div>`,
            warning: `<div class="toast-icon"><svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg></div>`,
            info: `<div class="toast-icon"><svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg></div>`
        };
        return icons[type] || icons.info;
    }

    remove(toast) {
        if (!toast || !toast.parentElement) return;
        toast.classList.add('removing');
        setTimeout(() => {
            if (toast.parentElement) toast.parentElement.removeChild(toast);
            this.toasts = this.toasts.filter(t => t !== toast);
        }, 300);
    }

    success(message, title = 'Success') { 
        return this.show({ type: 'success', title, message }); 
    }
    error(message, title = 'Error') { 
        return this.show({ type: 'error', title, message, duration: 6000 }); 
    }
    warning(message, title = 'Warning') { 
        return this.show({ type: 'warning', title, message }); 
    }
    info(message, title = 'Info') { 
        return this.show({ type: 'info', title, message }); 
    }
    clearAll() { 
        this.toasts.forEach(t => this.remove(t)); 
    }
}

const toastManager = new ToastManager();
const showToast = (type, message, title) => toastManager.show({ type, message, title });
const showSuccess = (message, title = 'Success') => toastManager.success(message, title);
const showError = (message, title = 'Error') => toastManager.error(message, title);
const showWarning = (message, title = 'Warning') => toastManager.warning(message, title);
const showInfo = (message, title = 'Info') => toastManager.info(message, title);


const API_URL = 'http://localhost:5000/api';

async function apiCall(endpoint, method = 'GET', data = null, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const config = { method, headers };
    if (data && method !== 'GET') config.body = JSON.stringify(data);
    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Something went wrong');
        return result;
    } catch (error) {
        throw error;
    }
}

const getToken = () => localStorage.getItem('token');
const saveToken = (token) => localStorage.setItem('token', token);
const saveUser = (userData) => localStorage.setItem('user', JSON.stringify(userData));
const getUser = () => { 
    const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; 
};
const clearAuth = () => { 
    localStorage.removeItem('token'); localStorage.removeItem('user'); 
};
const isLoggedIn = () => !!getToken();


async function init() {
    const user = getUser();
    const token = getToken();
    if (token && user && user.role === 'admin' && window.location.pathname === '/') {
        window.location.href = '/admin-dashboard';
        return;
    }
    updateAuthUI();
    const hasFlightFilters = document.getElementById('flight-departure') !== null;
    const hasBusFilters = document.getElementById('bus-departure') !== null;
    if (hasFlightFilters || hasBusFilters) await loadOffersFromDB();
    if (window.location.search.includes('token=')) await handlePayPalReturn();
    if (window.location.pathname.includes('my-reservations')) await loadUserReservations();
}


function toggleTheme() {
    const body = document.body;
    const icon = document.getElementById('theme-icon');
    if (body.classList.contains('light-mode')) {
        body.classList.replace('light-mode', 'dark-mode');
        icon.innerHTML = '<path d="M12 18c-3.3 0-6-2.7-6-6s2.7-6 6-6 6 2.7 6 6-2.7 6-6 6zm0-10c-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4-1.8-4-4-4zM13 3h-2v2h2V3zm0 16h-2v2h2v-2zm8-8v2h-2v-2h2zM5 11H3v2h2v-2zm13.66-5.66l-1.41 1.41 1.41 1.41 1.41-1.41-1.41-1.41zm-12.02 0L5.23 6.75 6.64 8.16 8.05 6.75 6.64 5.34zm12.02 12.02l-1.41-1.41-1.41 1.41 1.41 1.41 1.41-1.41zM8.05 17.25l-1.41-1.41-1.41 1.41 1.41 1.41 1.41-1.41z"/>';
    } else {
        body.classList.replace('dark-mode', 'light-mode');
        icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
}

function goToReservations() { 
    window.location.href = '/my-reservations'; 
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}


function updateAuthUI() {
    const user = getUser();
    const headerButtons = document.querySelector('.header-buttons');
    const fabContainer = document.getElementById('company-action-btn');
    const themeToggle = `
        <div class="theme-toggle" onclick="toggleTheme()">
            <svg id="theme-icon" class="icon" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
        </div>`;

    if (isLoggedIn() && user) {
        headerButtons.innerHTML = `
            <span style="color: #6b7280; margin-right: 1rem;">Welcome, ${user.email}</span>
            ${user.role === 'user' ? `
                <div class="theme-toggle" onclick="goToReservations()" title="My Reservations">
                    <svg class="icon" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2zM7.16 14h9.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0 0 21.08 5H6.21L5.27 3H2v2h2l3.6 7.59-1.35 2.44C5.52 15.37 6.48 17 8 17h12v-2H8l1.16-2z"/>
                    </svg>
                </div>` : ''}
            <button class="btn btn-secondary" onclick="openAccountModal()">
                <svg class="icon" style="width:18px;height:18px;margin-right:0.25rem;" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
                Account
            </button>
            <button class="btn btn-secondary" onclick="logout()">Logout</button>
            ${themeToggle}`;

        if ((user.role === 'company_admin' || user.role === 'company_member') && fabContainer) {
            fabContainer.style.display = 'block';
            updateFABMenu(user.role);
        } else if (fabContainer) {
            fabContainer.style.display = 'none';
        }
    } else {
        headerButtons.innerHTML = `
            <button class="btn btn-secondary" onclick="openAuthModal()">Login</button>
            <button class="btn btn-primary" onclick="openCompanyModal()">Register as Company</button>
            ${themeToggle}`;
        if (fabContainer) fabContainer.style.display = 'none';
    }
}

function updateFABMenu(userRole) {
    const fabMenu = document.querySelector('.fab-menu');
    if (!fabMenu) return;
    const createOfferBtn = `
        <button class="fab-option" onclick="openCreateOfferModal(); closeCompanyMenu();">
            <svg fill="currentColor" viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
            Create Offer
        </button>`;
    const manageOffersBtn = `
        <button class="fab-option" onclick="openOffersListModal(); closeCompanyMenu();">
            <svg fill="currentColor" viewBox="0 0 24 24"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9h-4v4h-2v-4H9V9h4V5h2v4h4v2z"/></svg>
            Manage Offers
        </button>`;

    if (userRole === 'company_admin') {
        fabMenu.innerHTML = `
            <button class="fab-option" onclick="openAddMemberModal(); closeCompanyMenu();">
                <svg fill="currentColor" viewBox="0 0 24 24"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                Add Member
            </button>
            <button class="fab-option" onclick="openMembersListModal(); closeCompanyMenu();">
                <svg fill="currentColor" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                Manage Members
            </button>
            ${createOfferBtn}
            ${manageOffersBtn}`;
    } else if (userRole === 'company_member') {
        fabMenu.innerHTML = createOfferBtn + manageOffersBtn;
    }
}

function logout() {
    clearAuth();
    updateAuthUI();
    showSuccess('You have been logged out successfully', 'Logged Out');
    setTimeout(() => window.location.href = '/', 1000);
}


function openAuthModal() { 
    document.getElementById('auth-modal').classList.add('active'); 
    switchToLogin(); 
}
function closeAuthModal() { 
    document.getElementById('auth-modal').classList.remove('active'); 
}

function switchToLogin() {
    document.getElementById('register-form').classList.remove('active');
    setTimeout(() => document.getElementById('login-form').classList.add('active'), 50);
}

function switchToRegister() {
    document.getElementById('login-form').classList.remove('active');
    setTimeout(() => document.getElementById('register-form').classList.add('active'), 50);
}

function openCompanyModal() { 
    document.getElementById('company-modal').classList.add('active'); 
}

function closeCompanyModal() { 
    document.getElementById('company-modal').classList.remove('active'); 
}

async function handleLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    if (!email || !password) { 
        showWarning('Please fill in all fields', 'Missing Information'); 
        return; 
    }
    const loginBtn = document.querySelector('#login-form .btn-auth');
    loginBtn.textContent = 'Logging in...';
    loginBtn.disabled = true;
    try {
        const result = await apiCall('/auth/login', 'POST', { email, password });
        if (result.success) {
            saveToken(result.data.token);
            saveUser(result.data);
            closeAuthModal();
            document.getElementById('login-email').value = '';
            document.getElementById('login-password').value = '';
            showSuccess(`Welcome back, ${result.data.email}!`, 'Login Successful');
            if (result.data.role === 'admin') {
                setTimeout(() => window.location.href = '/admin-dashboard', 1000);
            } else {
                updateAuthUI();
            }
        }
    } catch (error) {
        showError(error.message, 'Login Failed');
    } finally {
        if (loginBtn) { loginBtn.textContent = 'Login'; loginBtn.disabled = false; }
    }
}

async function handleUserRegister() {
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    if (!email || !password || !confirmPassword) { 
        showWarning('Please fill in all fields', 'Missing Information'); 
        return; 
    }
    if (password !== confirmPassword) { 
        showError('Passwords do not match', 'Validation Error'); 
        return; 
    }
    if (password.length < 6) { 
        showWarning('Password must be at least 6 characters long', 'Weak Password'); 
        return; 
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { 
        showError('Please enter a valid email address', 'Invalid Email'); 
        return; 
    }
    const registerBtn = document.querySelector('#register-form .btn-auth');
    registerBtn.textContent = 'Creating Account...';
    registerBtn.disabled = true;
    try {
        const result = await apiCall('/auth/register', 'POST', { email, password });
        if (result.success) {
            saveToken(result.data.token);
            saveUser(result.data);
            updateAuthUI();
            closeAuthModal();
            document.getElementById('register-email').value = '';
            document.getElementById('register-password').value = '';
            document.getElementById('register-confirm-password').value = '';
            showSuccess(`Welcome to TravelHub, ${result.data.email}!`, 'Registration Successful');
        }
    } catch (error) {
        showError(error.message, 'Registration Failed');
    } finally {
        if (registerBtn) { 
            registerBtn.textContent = 'Create Account'; registerBtn.disabled = false; 
        }
    }
}

async function handleCompanyRegister() {
    const companyName = document.getElementById('company-name').value.trim();
    const companyTypeSelect = document.getElementById('company-type');
    const companyType = companyTypeSelect ? companyTypeSelect.value : '';
    const email = document.getElementById('company-email').value.trim();
    const password = document.getElementById('company-password').value;
    const confirmPassword = document.getElementById('company-confirm-password').value;
    if (!companyName || !companyType || !email || !password || !confirmPassword) { 
        showWarning('Please fill in all fields', 'Missing Information'); 
        return; 
    }
    if (password !== confirmPassword) { 
        showError('Passwords do not match', 'Validation Error'); 
        return; 
    }
    if (password.length < 6) { 
        showWarning('Password must be at least 6 characters long', 'Weak Password'); 
        return; 
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { 
        showError('Please enter a valid email address', 'Invalid Email'); 
        return; 
    }
    const registerBtn = document.querySelector('#company-modal .btn-auth');
    registerBtn.textContent = 'Registering Company...';
    registerBtn.disabled = true;
    try {
        const result = await apiCall('/auth/register-company', 'POST', { company: companyName, company_type: companyType, email, password });
        if (result.success) {
            saveToken(result.data.token);
            saveUser(result.data);
            updateAuthUI();
            closeCompanyModal();
            document.getElementById('company-name').value = '';
            if (companyTypeSelect) companyTypeSelect.selectedIndex = 0;
            document.getElementById('company-email').value = '';
            document.getElementById('company-password').value = '';
            document.getElementById('company-confirm-password').value = '';
            showSuccess(`Your company "${result.data.company}" has been registered successfully!`, 'Company Registered');
        }
    } catch (error) {
        showError(error.message, 'Registration Failed');
    } finally {
        if (registerBtn) { 
            registerBtn.textContent = 'Register Company'; registerBtn.disabled = false; 
        }
    }
}


function openAccountModal() {
    const user = getUser();
    if (!user) { 
        showWarning('Please login to access your account', 'Authentication Required'); 
        return; 
    }
    document.getElementById('account-user-email').textContent = user.email;
    document.getElementById('profile-email').textContent = user.email;
    const roleBadge = document.getElementById('profile-role');
    roleBadge.textContent = user.role.replace('_', ' ');
    roleBadge.className = `role-badge ${user.role}`;
    if (user.role === 'company_admin' || user.role === 'company_member') {
        document.getElementById('profile-company-section').style.display = 'block';
        document.getElementById('profile-company-type-section').style.display = 'block';
        document.getElementById('profile-company').textContent = user.company || 'N/A';
        const companyTypeBadge = document.getElementById('profile-company-type');
        companyTypeBadge.textContent = user.company_type || 'N/A';
        companyTypeBadge.className = `company-type-badge ${user.company_type}`;
    } else {
        document.getElementById('profile-company-section').style.display = 'none';
        document.getElementById('profile-company-type-section').style.display = 'none';
    }
    document.getElementById('profile-created-at').textContent = new Date(user.createdAt).toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    document.getElementById('account-modal').classList.add('active');
    switchAccountTab('profile');
}

function closeAccountModal() { 
    document.getElementById('account-modal').classList.remove('active'); 
}

function switchAccountTab(tabName) {
    document.querySelectorAll('.account-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.account-tab-content').forEach(content => content.classList.remove('active'));
    document.querySelectorAll('.account-tab').forEach(tab => {
        if ((tabName === 'profile' && tab.textContent.includes('Profile')) ||
            (tabName === 'security' && tab.textContent.includes('Security'))) {
            tab.classList.add('active');
        }
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

async function handleChangePassword(event) {
    event.preventDefault();
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-new-password').value;
    if (!currentPassword || !newPassword || !confirmPassword) { 
        showWarning('Please fill in all password fields', 'Missing Information'); 
        return; 
    }
    if (newPassword.length < 6) { 
        showWarning('New password must be at least 6 characters long', 'Weak Password'); 
        return; 
    }
    if (newPassword !== confirmPassword) { 
        showError('New passwords do not match', 'Validation Error'); 
        return; 
    }
    if (currentPassword === newPassword) { 
        showWarning('New password must be different from current password', 'Same Password'); 
        return; 
    }
    try {
        const result = await apiCall('/auth/change-password', 'PUT', { currentPassword, newPassword }, getToken());
        if (result.success) {
            showSuccess('Your password has been changed successfully', 'Password Updated');
            document.getElementById('change-password-form').reset();
            switchAccountTab('profile');
        }
    } catch (error) {
        showError(error.message, 'Password Change Failed');
    }
}

function showDeleteAccountConfirmation() {
    closeAccountModal();
    document.getElementById('delete-account-modal').classList.add('active');
    document.getElementById('delete-confirmation-input').value = '';
}

function closeDeleteAccountModal() { 
    document.getElementById('delete-account-modal').classList.remove('active'); 
}

async function confirmDeleteAccount() {
    if (document.getElementById('delete-confirmation-input').value !== 'DELETE') {
        showError('Please type "DELETE" to confirm account deletion', 'Confirmation Required');
        return;
    }
    const token = getToken();
    const user = getUser();
    if (!token || !user) { 
        showError('You must be logged in to delete your account', 'Authentication Required'); 
        return; 
    }
    const deleteBtn = document.querySelector('#delete-account-modal .btn-danger:last-child');
    deleteBtn.textContent = 'Deleting...';
    deleteBtn.disabled = true;
    try {
        const result = await apiCall(`/auth/users/${user.id}`, 'DELETE', null, token);
        if (result.success) {
            showSuccess('Your account has been permanently deleted', 'Account Deleted');
            clearAuth();
            closeDeleteAccountModal();
            closeAccountModal();
            updateAuthUI();
            setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 1500);
        }
    } catch (error) {
        showError(error.message || 'Failed to delete account', 'Account Deletion Failed');
        if (deleteBtn) { 
            deleteBtn.textContent = 'Delete Account'; deleteBtn.disabled = false; 
        }
    }
}


let flightOffers = [];
let busOffers = [];

async function loadOffersFromDB() {
    try {
        const result = await apiCall('/company/offers', 'GET');
        if (result.success && Array.isArray(result.data)) {
            flightOffers = result.data.filter(o => o.company_type === 'flight').map(mapDbOfferToUI);
            busOffers = result.data.filter(o => o.company_type === 'bus').map(mapDbOfferToUI);
            populateFlightDropdowns();
            populateBusDropdowns();
            populateCompanyFilters();
            renderFlights(flightOffers);
            renderBuses(busOffers);
        } else {
            renderFlights([]);
            renderBuses([]);
        }
    } catch (error) {
        showError(error.message || 'Failed to load offers', 'Error');
    }
}

function mapDbOfferToUI(offer) {
    return {
        id: offer.id,
        company: offer.company,
        company_type: offer.company_type,
        departure: offer.depart,
        arrival: offer.arrive,
        title: `${offer.depart} - ${offer.arrive}`,
        description:  offer.description,
        price: `$${offer.price}`,
        date: offer.date,
        image: offer.image
            ? `http://localhost:5000/uploads/${offer.image}`
            : 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&h=500&fit=crop'
    };
}

function renderFlights(offers) {
    document.getElementById('flights-grid').innerHTML = offers.map(offer => `
        <div class="card" id="card-flight">
            <div class="card-image">
                <img src="${offer.image}" alt="${offer.title}">
                <div class="card-date-badge">
                    <svg class="icon" fill="currentColor" viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z"/></svg>
                    ${formatDate(offer.date)}
                </div>
                <div class="card-image-overlay"><h3 class="card-title">${offer.title}</h3></div>
            </div>
            <div class="card-content">
                <p class="card-company">${offer.company}</p>
                <p class="card-description">${offer.description}</p>
                <div class="card-footer">
                    <span class="card-price">${offer.price}</span>
                    <button class="btn-reserve" onclick="reserveFlight(${offer.id})">Reserve</button>
                </div>
            </div>
        </div>`).join('');
}

function renderBuses(offers) {
    document.getElementById('buses-grid').innerHTML = offers.map(offer => `
        <div class="card" id="card-bus">
            <div class="card-image">
                <img src="${offer.image}" alt="${offer.title}">
                <div class="card-date-badge bus">
                    <svg class="icon" fill="currentColor" viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z"/></svg>
                    ${formatDate(offer.date)}
                </div>
                <div class="card-image-overlay"><h3 class="card-title">${offer.title}</h3></div>
            </div>
            <div class="card-content">
                <p class="card-company bus">${offer.company}</p>
                <p class="card-description">${offer.description}</p>
                <div class="card-footer">
                    <span class="card-price">${offer.price}</span>
                    <button class="btn-reserve bus" onclick="reserveBus(${offer.id})">Reserve</button>
                </div>
            </div>
        </div>`).join('');
}


let flightFilters = { 
    companies: [], 
    departure: '', 
    arrival: '', 
    date: '' 
};
let busFilters = { 
    companies: [], 
    departure: '', 
    arrival: '', 
    date: '' 
};

function populateFlightDropdowns() {
    const departures = [...new Set(flightOffers.map(f => f.departure))].sort();
    const arrivals = [...new Set(flightOffers.map(f => f.arrival))].sort();
    const depSel = document.getElementById('flight-departure');
    const arrSel = document.getElementById('flight-arrival');
    depSel.innerHTML = '<option value="">All Departures</option>';
    arrSel.innerHTML = '<option value="">All Arrivals</option>';
    departures.forEach(d => { 
        const o = document.createElement('option'); 
        o.value = o.textContent = d; 
        depSel.appendChild(o); 
    });
    arrivals.forEach(a  => { 
        const o = document.createElement('option'); 
        o.value = o.textContent = a; 
        arrSel.appendChild(o); 
    });
}

function populateBusDropdowns() {
    const departures = [...new Set(busOffers.map(b => b.departure))].sort();
    const arrivals = [...new Set(busOffers.map(b => b.arrival))].sort();
    const depSel = document.getElementById('bus-departure');
    const arrSel = document.getElementById('bus-arrival');
    depSel.innerHTML = '<option value="">All Departures</option>';
    arrSel.innerHTML = '<option value="">All Arrivals</option>';
    departures.forEach(d => { 
        const o = document.createElement('option'); 
        o.value = o.textContent = d; 
        depSel.appendChild(o); 
    });
    arrivals.forEach(a => { 
        const o = document.createElement('option'); 
        o.value = o.textContent = a; 
        arrSel.appendChild(o); 
    });
}

function populateCompanyFilters() {
    const flightCompanies = [...new Set(flightOffers.map(f => f.company))].sort();
    const busCompanies = [...new Set(busOffers.map(b => b.company))].sort();
    const flightDD = document.getElementById('flight-company-dropdown');
    if (flightDD) flightDD.innerHTML = flightCompanies.map(c => `<label class="checkbox-label"><input type="checkbox" value="${c}" onchange="updateFlightCompanies()"><span>${c}</span></label>`).join('');
    const busDD = document.getElementById('bus-company-dropdown');
    if (busDD) busDD.innerHTML = busCompanies.map(c => `<label class="checkbox-label"><input type="checkbox" value="${c}" onchange="updateBusCompanies()"><span>${c}</span></label>`).join('');
}

function toggleFlightCompanies(event) { 
    event.stopPropagation(); 
    document.getElementById('flight-company-dropdown').classList.toggle('active'); 
}

function toggleBusCompanies(event) { 
    event.stopPropagation(); 
    document.getElementById('bus-company-dropdown').classList.toggle('active'); 
}

function updateFlightCompanies() {
    flightFilters.companies = Array.from(document.querySelectorAll('#flight-company-dropdown input[type="checkbox"]:checked')).map(cb => cb.value);
    document.getElementById('flight-company-text').textContent = flightFilters.companies.length === 0 ? 'All Companies' : `${flightFilters.companies.length} selected`;
    filterFlights();
}

function updateBusCompanies() {
    busFilters.companies = Array.from(document.querySelectorAll('#bus-company-dropdown input[type="checkbox"]:checked')).map(cb => cb.value);
    document.getElementById('bus-company-text').textContent = busFilters.companies.length === 0 ? 'All Companies' : `${busFilters.companies.length} selected`;
    filterBuses();
}

function filterFlights() {
    flightFilters.departure = document.getElementById('flight-departure').value;
    flightFilters.arrival = document.getElementById('flight-arrival').value;
    flightFilters.date = document.getElementById('flight-date').value;
    renderFlights(flightOffers.filter(o =>
        (flightFilters.companies.length === 0 || flightFilters.companies.includes(o.company)) &&
        (!flightFilters.departure || o.departure === flightFilters.departure) &&
        (!flightFilters.arrival || o.arrival === flightFilters.arrival) &&
        (!flightFilters.date || o.date === flightFilters.date)
    ));
    updateActiveFilters('flight');
}

function filterBuses() {
    busFilters.departure = document.getElementById('bus-departure').value;
    busFilters.arrival = document.getElementById('bus-arrival').value;
    busFilters.date = document.getElementById('bus-date').value;
    renderBuses(busOffers.filter(o =>
        (busFilters.companies.length === 0 || busFilters.companies.includes(o.company)) &&
        (!busFilters.departure || o.departure === busFilters.departure) &&
        (!busFilters.arrival || o.arrival === busFilters.arrival) &&
        (!busFilters.date || o.date === busFilters.date)
    ));
    updateActiveFilters('bus');
}

function updateActiveFilters(type) {
    const filters = type === 'flight' ? flightFilters : busFilters;
    const container = document.getElementById(`${type}-active-filters`);
    const clearBtn = document.getElementById(`clear-${type}-filters`);
    let html = '';
    filters.companies.forEach(c => { 
        html += `<span class="filter-tag">${c} <span class="filter-tag-close" onclick="removeFilter('${type}', 'company', '${c}')">×</span></span>`; 
    });
    if (filters.departure) html += `<span class="filter-tag">From: ${filters.departure} <span class="filter-tag-close" onclick="removeFilter('${type}', 'departure')">×</span></span>`;
    if (filters.arrival) html += `<span class="filter-tag">To: ${filters.arrival} <span class="filter-tag-close" onclick="removeFilter('${type}', 'arrival')">×</span></span>`;
    if (filters.date) html += `<span class="filter-tag">${filters.date} <span class="filter-tag-close" onclick="removeFilter('${type}', 'date')">×</span></span>`;
    if (html) {
        container.innerHTML = html;
        container.classList.remove('hidden');
        clearBtn.style.display = 'flex';
    } else {
        container.classList.add('hidden');
        clearBtn.style.display = 'none';
    }
}

function removeFilter(type, filterType, value) {
    const filters = type === 'flight' ? flightFilters : busFilters;
    if (filterType === 'company') {
        filters.companies = filters.companies.filter(c => c !== value);
        const cb = document.querySelector(`#${type}-company-dropdown input[value="${value}"]`);
        if (cb) cb.checked = false;
        document.getElementById(`${type}-company-text`).textContent = filters.companies.length === 0 ? 'All Companies' : `${filters.companies.length} selected`;
    } else if (filterType === 'departure') { 
        filters.departure = ''; document.getElementById(`${type}-departure`).value = ''; 
    }
    else if (filterType === 'arrival') { 
        filters.arrival = ''; 
        document.getElementById(`${type}-arrival`).value = ''; 
    }
    else if (filterType === 'date') { 
        filters.date = ''; 
        document.getElementById(`${type}-date`).value = ''; 
    }
    type === 'flight' ? filterFlights() : filterBuses();
}

function clearFlightFilters() {
    flightFilters = { 
        companies: [], 
        departure: '', 
        arrival: '', 
        date: '' 
    };
    document.getElementById('flight-departure').value = '';
    document.getElementById('flight-arrival').value = '';
    document.getElementById('flight-date').value = '';
    document.getElementById('flight-company-text').textContent = 'All Companies';
    document.querySelectorAll('#flight-company-dropdown input[type="checkbox"]').forEach(cb => cb.checked = false);
    filterFlights();
}

function clearBusFilters() {
    busFilters = { 
        companies: [], 
        departure: '', 
        arrival: '', 
        date: '' 
    };
    document.getElementById('bus-departure').value = '';
    document.getElementById('bus-arrival').value = '';
    document.getElementById('bus-date').value = '';
    document.getElementById('bus-company-text').textContent = 'All Companies';
    document.querySelectorAll('#bus-company-dropdown input[type="checkbox"]').forEach(cb => cb.checked = false);
    filterBuses();
}


let currentReservation = { 
    id: null, 
    type: null, 
    title: '', 
    company: '', 
    price: 0, 
    date: '' 
};

function reserveFlight(id) {
    const f = flightOffers.find(f => f.id === id);
    currentReservation = { 
        id: f.id, 
        type: 'flight', 
        title: f.title, 
        company: f.company, 
        price: parseFloat(f.price.replace('$', '').replace(',', '')), 
        date: f.date 
    };
    openReservationModal();
}

function reserveBus(id) {
    const b = busOffers.find(b => b.id === id);
    currentReservation = { 
        id: b.id, 
        type: 'bus', 
        title: b.title, 
        company: b.company, 
        price: parseFloat(b.price.replace('$', '').replace(',', '')), 
        date: b.date };
    openReservationModal();
}

function openReservationModal() {
    document.getElementById('reservation-title').textContent = currentReservation.title;
    document.getElementById('reservation-company').textContent = currentReservation.company;
    document.getElementById('reservation-date').textContent = currentReservation.date;
    document.getElementById('reservation-price').textContent = `$${currentReservation.price}`;
    document.getElementById('seats-count').value = 1;
    document.querySelector('input[name="luggage"][value="free"]').checked = true;
    document.querySelector('input[name="meal"][value="none"]').checked = true;
    updateTotal();
    document.getElementById('reservation-modal').classList.add('active');
}

function closeReservationModal() { 
    document.getElementById('reservation-modal').classList.remove('active'); 
}

function incrementSeats() { 
    const i = document.getElementById('seats-count'); 
    if (parseInt(i.value) < 10) { 
        i.value = parseInt(i.value) + 1; updateTotal(); 
    } 
}

function decrementSeats() { 
    const i = document.getElementById('seats-count'); 
    if (parseInt(i.value) > 1)  { 
        i.value = parseInt(i.value) - 1; updateTotal(); 
    } 
}

function updateTotal() {
    const seats = parseInt(document.getElementById('seats-count').value);
    const basePrice = currentReservation.price;
    const luggageMap = { 
        '10kg': 25, '20kg': 50 
    };
    const mealMap = { 
        snack: 5, light: 10, standard: 15, premium: 20, deluxe: 25 
    };
    const luggagePrice = luggageMap[document.querySelector('input[name="luggage"]:checked').value] || 0;
    const mealPrice = mealMap[document.querySelector('input[name="meal"]:checked').value] || 0;
    document.getElementById('total-price').textContent = `$${((basePrice + luggagePrice + mealPrice) * seats).toFixed(2)}`;
}

async function confirmReservation() {
    const seats = parseInt(document.getElementById('seats-count').value);
    const luggage = document.querySelector('input[name="luggage"]:checked').value;
    const meal = document.querySelector('input[name="meal"]:checked').value;
    const totalPrice = parseFloat(document.getElementById('total-price').textContent.replace('$', ''));

    if (!isLoggedIn()) {
        showWarning('Please login to make a reservation', 'Authentication Required');
        closeReservationModal();
        openAuthModal();
        return;
    }

    const user = getUser();
    if (user.role !== 'user') {
        showError('Only regular users can make reservations.', 'Access Denied');
        return;
    }

    const confirmBtn = document.querySelector('#reservation-modal .btn-primary');
    confirmBtn.textContent = 'Processing...';
    confirmBtn.disabled = true;

    try {
        const isUpdate = !!currentReservation.reservationId;
        const endpoint = isUpdate 
            ? `/reservations/${currentReservation.reservationId}` 
            : '/reservations';
        const method = isUpdate ? 'PUT' : 'POST';

        const result = await apiCall(endpoint, method, {
            offerId: currentReservation.id,
            numberOfSeats: seats,
            luggageType: luggage,
            mealType: meal,
            totalPrice
        }, getToken());

        if (result.success) {
            const { reservation, amountToPay, paypalApproveUrl } = result.data;

            if (!paypalApproveUrl || amountToPay <= 0) {
                showSuccess('Reservation updated successfully. No payment required.', 'Reservation Updated');
                closeReservationModal();
                currentReservation = { id: null, type: null, title: '', company: '', price: 0, date: '' };
                if (window.location.pathname.includes('my-reservations')) await loadUserReservations();
                return;
            }

            localStorage.setItem('pendingReservationUpdate', JSON.stringify({
                reservationId: reservation.id,
                numberOfSeats: seats,
                luggageType: luggage,
                mealType: meal,
                totalPrice
            }));

            window.location.href = paypalApproveUrl + `&reservationId=${reservation.id}`;
        }
    } catch (error) {
        showError(error.message || 'Failed to process reservation', 'Reservation Failed');
    } finally {
        confirmBtn.textContent = currentReservation.reservationId 
            ? 'Update Reservation' 
            : 'Confirm Reservation';
        confirmBtn.disabled = false;
    }
}

async function handlePayPalReturn() {
    const urlParams = new URLSearchParams(window.location.search);
    const paypalOrderId = urlParams.get('token');
    const reservationId = urlParams.get('reservationId');
    if (!paypalOrderId || !reservationId) return;
    try {
        const pendingUpdate = JSON.parse(localStorage.getItem('pendingReservationUpdate') || 'null');
        const payload = { paypalOrderId };
        if (pendingUpdate && pendingUpdate.reservationId == reservationId) {
            payload.numberOfSeats = pendingUpdate.numberOfSeats;
            payload.luggageType = pendingUpdate.luggageType;
            payload.mealType = pendingUpdate.mealType;
            payload.totalPrice = pendingUpdate.totalPrice;
        }
        const result = await apiCall(`/reservations/${reservationId}/confirm`, 'POST', payload, getToken());
        localStorage.removeItem('pendingReservationUpdate');
        if (result.success) {
            showSuccess('Your reservation has been confirmed and payment processed successfully!', 'Reservation Confirmed');
            window.history.replaceState({}, document.title, window.location.pathname);
            setTimeout(() => window.location.href = '/my-reservations.html', 2000);
        }
    } catch (error) {
        showError(error.message || 'Failed to confirm payment', 'Payment Failed');
    }
}

async function loadUserReservations() {
    try {
        const result = await apiCall('/reservations/my-reservations', 'GET', null, getToken());
        if (result.success) { window.userReservations = result.data; renderUserReservations(result.data); }
    } catch (error) {
        showError(error.message || 'Failed to load reservations', 'Error');
    }
}

function renderUserReservations(reservations) {
    const container = document.getElementById('reservations-list');
    if (!reservations || reservations.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg fill="currentColor" viewBox="0 0 24 24"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                <h3>No Reservations Yet</h3>
                <p>You haven't made any reservations yet</p>
            </div>`;
        return;
    }
    container.innerHTML = reservations.map(r => {
        const statusClass = r.status === 'confirmed' ? 'confirmed' : r.status === 'cancelled' ? 'cancelled' : 'pending';
        return `
            <div class="reservation-card ${statusClass}">
                <div class="reservation-header">
                    <img src="${r.offer.image ? `http://localhost:5000/uploads/${r.offer.image}` : 'default-image.jpg'}">
                    <div class="reservation-info">
                        <h3>${r.offer.depart} → ${r.offer.arrive}</h3>
                        <p class="company">${r.offer.company}</p>
                        <p class="date">${formatDate(r.offer.date)}</p>
                    </div>
                    <span class="status-badge ${statusClass}">${r.status}</span>
                </div>
                <div class="reservation-details">
                    <div class="detail-row"><span>Seats:</span><span>${r.number_places_reserved}</span></div>
                    <div class="detail-row"><span>Luggage:</span><span>${r.luggage_type}</span></div>
                    <div class="detail-row"><span>Meal:</span><span>${r.meal_type}</span></div>
                    <div class="detail-row total"><span>Total:</span><span>$${parseFloat(r.total_price).toFixed(2)}</span></div>
                </div>
                ${r.status !== 'cancelled' ? `
                <div class="reservation-actions">
                    <button class="btn btn-primary" style="margin-right:10px;" onclick="updateReservation(${r.id})">Update Reservation</button>
                    <button class="btn btn-danger" onclick="cancelReservation(${r.id})">Cancel Reservation</button>
                </div>` : ''}
            </div>`;
    }).join('');
}

async function cancelReservation(reservationId) {
    if (!confirm('Are you sure you want to cancel this reservation? If payment was made, a refund will be initiated.')) return;
    try {
        const result = await apiCall(`/reservations/${reservationId}/cancel`, 'PUT', null, getToken());
        if (result.success) { 
            showSuccess('Your reservation has been cancelled successfully', 'Reservation Cancelled'); 
            loadUserReservations(); 
        }
    } catch (error) {
        showError(error.message || 'Failed to cancel reservation', 'Cancellation Failed');
    }
}

function updateReservation(reservationId) {
    const reservation = window.userReservations.find(r => r.id === reservationId);
    if (!reservation) { showError('Reservation not found', 'Error'); return; }
    currentReservation = {
        id: reservation.offer.id,
        reservationId: reservation.id,
        title: `${reservation.offer.depart} → ${reservation.offer.arrive}`,
        company: reservation.offer.company,
        date: reservation.offer.date,
        price: parseFloat(reservation.offer.price)
    };
    document.getElementById('reservation-title').textContent = currentReservation.title;
    document.getElementById('reservation-company').textContent = currentReservation.company;
    document.getElementById('reservation-date').textContent = currentReservation.date;
    document.getElementById('reservation-price').textContent = `$${currentReservation.price}`;
    document.getElementById('seats-count').value = reservation.number_places_reserved;
    const luggageInput = document.querySelector(`input[name="luggage"][value="${reservation.luggage_type}"]`);
    if (luggageInput) luggageInput.checked = true;
    const mealInput = document.querySelector(`input[name="meal"][value="${reservation.meal_type}"]`);
    if (mealInput) mealInput.checked = true;
    updateTotal();
    document.getElementById('reservation-modal').classList.add('active');
}


function openAddMemberModal() { 
    closeCompanyMenu(); 
    document.getElementById('add-member-modal').classList.add('active'); 
}

function closeAddMemberModal() { 
    document.getElementById('add-member-modal').classList.remove('active'); 
    document.getElementById('add-member-form').reset(); 
}

async function handleAddMember(event) {
    event.preventDefault();
    const email = document.getElementById('member-email').value.trim();
    const password = document.getElementById('member-password').value;
    if (!email || !password) { 
        showWarning('Please fill in all fields', 'Missing Information'); 
        return; 
    }
    if (password.length < 6) { 
        showWarning('Password must be at least 6 characters long', 'Weak Password'); 
        return; 
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { 
        showError('Please enter a valid email address', 'Invalid Email'); 
        return; 
    }
    const token = getToken();
    const user = getUser();
    if (!token || !user) { 
        showError('You must be logged in to add a member.', 'Unauthorized'); 
        return; 
    }
    if (user.role !== 'company_admin') { 
        showError('Only company admins can add members.', 'Access Denied'); 
        return; 
    }
    try {
        const result = await apiCall('/company/members', 'POST', { email, password }, token);
        if (result.success) {
            showSuccess(`Member ${email} has been added successfully!`, 'Member Added');
            closeAddMemberModal();
            const membersModal = document.getElementById('members-list-modal');
            if (membersModal && membersModal.classList.contains('active')) loadMembers();
        } else {
            showError(result.message || 'Failed to add member', 'Error');
        }
    } catch (error) {
        showError(error.message || 'Something went wrong', 'Failed to Add Member');
    }
}

function openMembersListModal() { 
    closeCompanyMenu(); 
    document.getElementById('members-list-modal').classList.add('active'); 
    loadMembers(); 
}

function closeMembersListModal() { 
    document.getElementById('members-list-modal').classList.remove('active'); 
}

async function loadMembers() {
    const membersList = document.getElementById('members-list');
    const token = getToken();
    const user = getUser();
    membersList.innerHTML = `<div class="loading-state"><svg class="spinner" viewBox="0 0 50 50"><circle class="spinner-path" cx="25" cy="25" r="20" fill="none" stroke-width="5"></circle></svg><p>Loading members...</p></div>`;
    if (!token || !user) { 
        showError('You must be logged in to view members.', 'Unauthorized');           
        showEmptyState(); 
        return; 
    }
    if (user.role !== 'company_admin') { 
        showError('Only company admins can view members.', 'Access Denied');           
        showEmptyState(); 
        return; 
    }
    try {
        const result = await apiCall('/company/members', 'GET', null, token);
        if (result.success && result.data) renderMembers(result.data);
        else showEmptyState();
    } catch (error) {
        membersList.innerHTML = `<div class="empty-state"><svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg><h3>Failed to Load Members</h3><p>${error.message || 'Please try again later'}</p></div>`;
        showError(error.message || 'Failed to load members', 'Load Failed');
    }
}

function renderMembers(members) {
    const membersList = document.getElementById('members-list');
    if (!members || members.length === 0) { showEmptyState(); return; }
    membersList.innerHTML = members.map(member => `
        <div class="member-card" data-member-id="${member.id}" data-member-email="${member.email}">
            <div class="member-info">
                <div class="member-avatar">${member.email.substring(0, 2).toUpperCase()}</div>
                <div class="member-details">
                    <div class="member-email">${member.email}</div>
                    <div class="member-meta"><span>•</span><span>Added ${formatDate(member.createdAt)}</span></div>
                </div>
            </div>
            <div class="member-actions">
                <button class="btn-icon edit" onclick="openEditMemberModal(${member.id})" title="Edit member">
                    <svg fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                </button>
                <button class="btn-icon delete" onclick="confirmDeleteMember(${member.id}, '${member.email}')" title="Delete member">
                    <svg fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                </button>
            </div>
        </div>`).join('');
}

function showEmptyState() {
    document.getElementById('members-list').innerHTML = `
        <div class="empty-state">
            <svg fill="currentColor" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
            <h3>No Team Members Yet</h3>
            <p>Add your first team member to get started</p>
        </div>`;
}

function filterMembers() {
    const term = document.getElementById('members-search').value.toLowerCase();
    document.querySelectorAll('.member-card').forEach(card => {
        card.style.display = card.dataset.memberEmail.toLowerCase().includes(term) ? 'flex' : 'none';
    });
}

function openEditMemberModal(memberId) {
    const card = document.querySelector(`[data-member-id="${memberId}"]`);
    document.getElementById('edit-member-id').value = memberId;
    document.getElementById('edit-member-email').value = card.dataset.memberEmail;
    document.getElementById('edit-member-modal').classList.add('active');
}

function closeEditMemberModal() { 
    document.getElementById('edit-member-modal').classList.remove('active'); 
    document.getElementById('edit-member-form').reset(); 
}

async function handleEditMember(event) {
    event.preventDefault();
    const memberId = document.getElementById('edit-member-id').value;
    const email = document.getElementById('edit-member-email').value.trim();
    const password = document.getElementById('edit-member-password').value.trim();
    if (!memberId) { 
        showError('Member ID is missing', 'Invalid Request'); 
        return; 
    }
    if (!email) { 
        showWarning('Email cannot be empty', 'Missing Information'); 
        return; 
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { 
        showError('Please enter a valid email address', 'Invalid Email'); 
        return; 
    }
    if (password && password.length < 6) { 
        showWarning('Password must be at least 6 characters long', 'Weak Password'); 
        return; 
    }
    const token = getToken();
    const user = getUser();
    if (!token || !user) { 
        showError('You must be logged in to edit members.', 'Unauthorized'); 
        return; 
    }
    if (user.role !== 'company_admin') { 
        showError('Only company admins can edit members.', 'Access Denied'); 
        return; 
    }
    const payload = { email };
    if (password) payload.password = password;
    try {
        const result = await apiCall(`/company/members/${memberId}`, 'PUT', payload, token);
        if (result.success) {
            showSuccess('Member updated successfully!', 'Updated');
            closeEditMemberModal();
            loadMembers();
        } else {
            showError(result.message || 'Failed to update member', 'Update Failed');
        }
    } catch (error) {
        showError(error.message || 'Failed to update member', 'Update Failed');
    }
}

function confirmDeleteMember(memberId, email) {
    if (confirm(`Are you sure you want to delete ${email}?\n\nThis action cannot be undone.`)) deleteMember(memberId);
}

async function deleteMember(memberId) {
    const token = getToken();
    const user = getUser();
    if (!token || !user) { 
        showError('You must be logged in to delete members.', 'Unauthorized'); 
        return; 
    }
    if (user.role !== 'company_admin') { 
        showError('Only company admins can delete members.', 'Access Denied'); 
        return; 
    }
    try {
        const result = await apiCall(`/company/members/${memberId}`, 'DELETE', null, token);
        if (result.success) { 
            showSuccess('Member deleted successfully!', 'Deleted'); 
            loadMembers(); 
        }
        else showError(result.message || 'Failed to delete member', 'Delete Failed');
    } catch (error) {
        showError(error.message || 'Failed to delete member', 'Delete Failed');
    }
}


function openCreateOfferModal() {
    closeCompanyMenu();
    document.getElementById('create-offer-modal').classList.add('active');
    document.getElementById('offer-date').setAttribute('min', new Date().toISOString().split('T')[0]);
}

function closeCreateOfferModal() { 
    document.getElementById('create-offer-modal').classList.remove('active'); document.getElementById('create-offer-form').reset(); 
}

async function handleCreateOffer(event) {
    event.preventDefault();
    const departure = document.getElementById('offer-departure').value.trim();
    const arrival = document.getElementById('offer-arrival').value.trim();
    const description = document.getElementById('offer-description').value.trim();
    const price = document.getElementById('offer-price').value;
    const date = document.getElementById('offer-date').value;
    const seats = document.getElementById('offer-seats').value;
    const imageFile = document.getElementById('offer-image').files[0];
    if (!departure || !arrival || !description || !price || !date || !seats) { 
        showWarning('Please fill in all required fields', 'Missing Information'); 
        return; 
    }
    if (isNaN(price) || parseFloat(price) <= 0) { 
        showError('Please enter a valid price', 'Invalid Price'); 
        return; 
    }
    if (isNaN(seats) || parseInt(seats) <= 0) { 
        showError('Please enter a valid number of seats', 'Invalid Seats'); 
        return; 
    }
    const token = getToken();
    const user  = getUser();
    if (!token || !user) { 
        showError('You must be logged in to create an offer', 'Unauthorized'); 
        return; 
    }
    if (user.role !== 'company_admin' && user.role !== 'company_member') { 
        showError('Only company users can create offers', 'Access Denied'); 
        return; 
    }
    const createBtn = document.querySelector('#create-offer-modal .btn-primary');
    if (createBtn) { 
        createBtn.textContent = 'Creating...'; 
        createBtn.disabled = true; 
    }
    try {
        const formData = new FormData();
        formData.append('departure', departure);
        formData.append('arrival', arrival);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('date', date);
        formData.append('number_places', seats);
        if (imageFile) formData.append('image', imageFile);
        const res = await fetch('http://localhost:5000/api/company/offers', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData });
        const result = await res.json();
        if (result.success) {
            showSuccess('Offer created successfully!', 'Created');
            closeCreateOfferModal();
            await loadOffersFromDB();
            if (typeof loadOffers === 'function') loadOffers();
        } else {
            showError(result.message || 'Failed to create offer', 'Creation Failed');
        }
    } catch (error) {
        showError(error.message || 'Failed to create offer', 'Creation Failed');
    } finally {
        if (createBtn) { 
            createBtn.textContent = 'Create Offer'; 
            createBtn.disabled = false; 
        }
    }
}

function openOffersListModal()  { 
    closeCompanyMenu(); 
    document.getElementById('offers-list-modal').classList.add('active'); 
    loadCompanyOffers(); 
}


function closeOffersListModal() { 
    document.getElementById('offers-list-modal').classList.remove('active');
}

async function loadCompanyOffers() {
    const offersList = document.getElementById('offers-list');
    const token = getToken();
    const user = getUser();
    offersList.innerHTML = `<div class="loading-state"><svg class="spinner" viewBox="0 0 50 50"><circle class="spinner-path" cx="25" cy="25" r="20" fill="none" stroke-width="5"></circle></svg><p>Loading offers...</p></div>`;
    if (!token || !user) { 
        showError('You must be logged in to view offers.', 'Unauthorized');   
        showEmptyOffersState(); 
        return; 
    }
    if (user.role !== 'company_admin' && user.role !== 'company_member') { 
        showError('Only company users can view offers.', 'Access Denied');    
        showEmptyOffersState(); 
        return; 
    }
    try {
        const result = await apiCall('/company/offers', 'GET', null, token);
        if (result.success && result.data) {
            const companyOffers = (Array.isArray(result.data) ? result.data : []).filter(o => o.company === user.company);
            companyOffers.length > 0 ? renderOffers(companyOffers) : showEmptyOffersState();
        } else {
            showEmptyOffersState();
        }
    } catch (error) {
        offersList.innerHTML = `<div class="empty-state"><svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg><h3>Failed to Load Offers</h3><p>${error.message || 'Please try again later'}</p></div>`;
        showError(error.message || 'Failed to load offers', 'Load Failed');
    }
}

function renderOffers(offers) {
    const offersList = document.getElementById('offers-list');
    if (!offers || offers.length === 0) { 
        showEmptyOffersState(); 
        return; 
    }
    offersList.innerHTML = offers.map(offer => `
        <div class="member-card" data-offer-id="${offer.id}" data-offer-route="${offer.depart} - ${offer.arrive}">
            <div class="member-info">
                <div class="member-avatar" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);">
                    ${offer.company_type === 'flight' ? '✈️' : '🚌'}
                </div>
                <div class="member-details">
                    <div class="member-email">${offer.depart} → ${offer.arrive}</div>
                    <div class="member-meta">
                        <span>$${offer.price}</span>
                        <span>•</span>
                        <span>${offer.number_places || 0} seats</span>
                        <span>•</span>
                        <span>${formatDate(offer.date)}</span>
                    </div>
                </div>
            </div>
            <div class="member-actions">
                <button class="btn-icon edit" onclick="openEditOfferModal(${offer.id})" title="Edit offer">
                    <svg fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                </button>
                <button class="btn-icon delete" onclick="confirmDeleteOffer(${offer.id}, '${offer.depart} - ${offer.arrive}')" title="Delete offer">
                    <svg fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                </button>
            </div>
        </div>`).join('');
}

function showEmptyOffersState() {
    document.getElementById('offers-list').innerHTML = `
        <div class="empty-state">
            <svg fill="currentColor" viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>
            <h3>No Offers Yet</h3>
            <p>Create your first offer to get started</p>
        </div>`;
}

function filterOffers() {
    const term = document.getElementById('offers-search').value.toLowerCase();
    document.querySelectorAll('#offers-list .member-card').forEach(card => {
        card.style.display = card.dataset.offerRoute.toLowerCase().includes(term) ? 'flex' : 'none';
    });
}

async function openEditOfferModal(offerId) {
    const token = getToken();
    const user = getUser();
    if (!token || !user) { 
        showError('You must be logged in to edit offers.', 'Unauthorized'); 
        return; 
    }
    try {
        const result = await apiCall('/company/offers', 'GET', null, token);
        if (!result.success || !result.data) return;
        const offer = result.data.find(o => o.id === offerId);
        if (!offer) { 
            showError('Offer not found', 'Error'); 
            return; 
        }
        if (offer.company !== user.company) { 
            showError("You can only edit your company's offers", 'Access Denied'); 
            return; 
        }
        document.getElementById('edit-offer-id').value = offer.id;
        document.getElementById('edit-offer-departure').value = offer.depart;
        document.getElementById('edit-offer-arrival').value = offer.arrive;
        document.getElementById('edit-offer-description').value = offer.description;
        document.getElementById('edit-offer-price').value = offer.price;
        document.getElementById('edit-offer-date').value = offer.date;
        document.getElementById('edit-offer-seats').value = offer.number_places;
        document.getElementById('edit-offer-modal').classList.add('active');
    } catch (error) {
        showError(error.message || 'Failed to load offer details', 'Error');
    }
}

function closeEditOfferModal() { 
    document.getElementById('edit-offer-modal').classList.remove('active'); 
    document.getElementById('edit-offer-form').reset(); 
}

async function handleEditOffer(event) {
    event.preventDefault();
    const offerId = document.getElementById('edit-offer-id').value;
    const departure = document.getElementById('edit-offer-departure').value.trim();
    const arrival = document.getElementById('edit-offer-arrival').value.trim();
    const description = document.getElementById('edit-offer-description').value.trim();
    const price = document.getElementById('edit-offer-price').value;
    const date = document.getElementById('edit-offer-date').value;
    const seats = document.getElementById('edit-offer-seats').value;
    const imageFile = document.getElementById('edit-offer-image').files[0];
    if (!offerId)  { 
        showError('Offer ID is missing', 'Invalid Request'); 
        return; 
    }
    if (!departure || !arrival || !description || !price || !date || !seats) { 
        showWarning('Please fill in all required fields', 'Missing Information'); 
        return; 
    }
    if (isNaN(price) || parseFloat(price) <= 0) { 
        showError('Please enter a valid price', 'Invalid Price'); 
        return; 
    }
    if (isNaN(seats) || parseInt(seats) <= 0) { 
        showError('Please enter a valid number of seats', 'Invalid Seats'); 
        return; 
    }
    const token = getToken();
    const user = getUser();
    if (!token || !user) { 
        showError('You must be logged in to edit offers.', 'Unauthorized'); 
        return; 
    }
    if (user.role !== 'company_admin' && user.role !== 'company_member') { 
        showError('Only company users can edit offers.', 'Access Denied'); 
        return; 
    }
    const updateBtn = document.querySelector('#edit-offer-modal .btn-primary');
    if (updateBtn) { 
        updateBtn.textContent = 'Updating...'; 
        updateBtn.disabled = true; 
    }
    try {
        const formData = new FormData();
        formData.append('depart', departure);
        formData.append('arrive',  arrival);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('date', date);
        formData.append('number_places', seats);
        if (imageFile) formData.append('image', imageFile);
        const res = await fetch(`http://localhost:5000/api/company/offers/${offerId}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: formData });
        const result = await res.json();
        if (result.success) {
            showSuccess('Offer updated successfully!', 'Updated');
            closeEditOfferModal();
            loadCompanyOffers();
            await loadOffersFromDB();
        } else {
            showError(result.message || 'Failed to update offer', 'Update Failed');
        }
    } catch (error) {
        showError(error.message || 'Failed to update offer', 'Update Failed');
    } finally {
        if (updateBtn) { updateBtn.textContent = 'Update Offer'; updateBtn.disabled = false; }
    }
}

function confirmDeleteOffer(offerId, route) {
    window.pendingDeleteOfferId = offerId;
    document.getElementById('delete-offer-route').textContent = route;
    document.getElementById('delete-offer-confirmation-input').value = '';
    document.getElementById('delete-offer-modal').classList.add('active');
}

function closeDeleteOfferModal() {
    document.getElementById('delete-offer-modal').classList.remove('active');
    document.getElementById('delete-offer-confirmation-input').value = '';
    window.pendingDeleteOfferId = null;
}

async function confirmDeleteOfferFinal() {
    if (document.getElementById('delete-offer-confirmation-input').value !== 'DELETE') {
        showError('Please type "DELETE" to confirm offer deletion', 'Confirmation Required');
        return;
    }
    const offerId = window.pendingDeleteOfferId;
    if (!offerId) { 
        showError('Offer ID is missing', 'Invalid Request'); 
        return; 
    }
    const token = getToken();
    const user = getUser();
    if (!token || !user) { 
        showError('You must be logged in to delete offers.', 'Unauthorized'); 
        return; 
    }
    if (user.role !== 'company_admin' && user.role !== 'company_member') { 
        showError('Only company users can delete offers.', 'Access Denied'); 
        return; 
    }
    const deleteBtn = document.querySelector('#delete-offer-modal .btn-danger:last-child');
    deleteBtn.textContent = 'Deleting...';
    deleteBtn.disabled = true;
    try {
        const result = await apiCall(`/company/offers/${offerId}`, 'DELETE', null, token);
        if (result.success) {
            showSuccess('Offer deleted successfully!', 'Deleted');
            closeDeleteOfferModal();
            loadCompanyOffers();
            await loadOffersFromDB();
            window.pendingDeleteOfferId = null;
        } else {
            showError(result.message || 'Failed to delete offer', 'Delete Failed');
        }
    } catch (error) {
        showError(error.message || 'Failed to delete offer', 'Delete Failed');
    } finally {
        if (deleteBtn) { 
            deleteBtn.textContent = 'Delete Offer'; 
            deleteBtn.disabled = false; 
        }
    }
}


function toggleCompanyMenu() { 
    document.getElementById('company-action-btn').classList.toggle('active'); 
}

function closeCompanyMenu() { 
    document.getElementById('company-action-btn').classList.remove('active'); 
}


document.addEventListener('click', function(event) {
    if (!event.target.closest('.multi-select')) {
        const fd = document.getElementById('flight-company-dropdown');
        const bd = document.getElementById('bus-company-dropdown');
        if (fd) fd.classList.remove('active');
        if (bd) bd.classList.remove('active');
    }
    const fabContainer = document.getElementById('company-action-btn');
    if (fabContainer && !event.target.closest('.fab-container')) closeCompanyMenu();
});

window.onclick = function(event) {
    const modals = {
        'auth-modal': closeAuthModal,
        'company-modal': closeCompanyModal,
        'reservation-modal': closeReservationModal,
        'account-modal': closeAccountModal,
        'delete-account-modal': closeDeleteAccountModal
    };
    Object.entries(modals).forEach(([id, fn]) => {
        const el = document.getElementById(id);
        if (event.target === el) fn();
    });
};


init();