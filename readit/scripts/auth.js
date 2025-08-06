// Authentication JavaScript for ReportIt Application

// DOM Elements
let currentTab = 'user';

// Initialize authentication page
document.addEventListener('DOMContentLoaded', function() {
    initializeAuthPage();
    setupFormValidation();
    setupEventListeners();
});

// Initialize authentication page
function initializeAuthPage() {
    // Set up form submissions
    const signupForm = document.getElementById('signupForm');
    const userLoginForm = document.getElementById('userLoginForm');
    const officialLoginForm = document.getElementById('officialLoginForm');
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignUp);
    }
    
    if (userLoginForm) {
        userLoginForm.addEventListener('submit', handleUserLogin);
    }
    
    if (officialLoginForm) {
        officialLoginForm.addEventListener('submit', handleOfficialLogin);
    }
}

// Setup form validation
function setupFormValidation() {
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Real-time password strength checking
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        if (input.name === 'password') {
            input.addEventListener('input', checkPasswordStrength);
        }
    });
    
    // Confirm password matching
    const confirmPassword = document.getElementById('confirmPassword');
    if (confirmPassword) {
        confirmPassword.addEventListener('input', checkPasswordMatch);
    }
}

// Switch between user and official login tabs
function switchTab(tab) {
    currentTab = tab;
    const userForm = document.getElementById('userLoginForm');
    const officialForm = document.getElementById('officialLoginForm');
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    // Update tab buttons
    tabBtns.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show/hide forms
    if (tab === 'user') {
        userForm.style.display = 'block';
        officialForm.style.display = 'none';
    } else {
        userForm.style.display = 'none';
        officialForm.style.display = 'block';
    }
}

// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const toggle = input.nextElementSibling;
    const icon = toggle.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Handle sign up
async function handleSignUp(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword')
    };
    
    // Validate form
    if (!validateSignUpForm(userData)) {
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    setLoadingState(submitBtn, true);
    
    try {
        // Simulate API call (replace with actual Firebase auth)
        await simulateAuthAPI('signup', userData);
        
        showNotification('Account created successfully! Please check your email for verification.', 'success');
        
        // Redirect to sign in page after short delay
        setTimeout(() => {
            window.location.href = 'signin.html';
        }, 2000);
        
    } catch (error) {
        showNotification(error.message || 'Failed to create account. Please try again.', 'error');
    } finally {
        setLoadingState(submitBtn, false);
    }
}

// Handle user login
async function handleUserLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password'),
        rememberMe: formData.get('rememberMe')
    };
    
    // Validate form
    if (!validateLoginForm(loginData)) {
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    setLoadingState(submitBtn, true);
    
    try {
        // Simulate API call (replace with actual Firebase auth)
        await simulateAuthAPI('login', loginData);
        
        showNotification('Welcome back! Redirecting to dashboard...', 'success');
        
        // Redirect to home page
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        
    } catch (error) {
        showNotification(error.message || 'Invalid credentials. Please try again.', 'error');
    } finally {
        setLoadingState(submitBtn, false);
    }
}

// Handle official login
async function handleOfficialLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const officialData = {
        email: formData.get('email'),
        officialCode: formData.get('officialCode'),
        password: formData.get('password')
    };
    
    // Validate form
    if (!validateOfficialLoginForm(officialData)) {
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    setLoadingState(submitBtn, true);
    
    try {
        // Simulate API call (replace with actual Firebase auth)
        await simulateAuthAPI('official-login', officialData);
        
        showNotification('Official access granted! Redirecting to admin dashboard...', 'success');
        
        // Redirect to admin dashboard (would be a different page)
        setTimeout(() => {
            window.location.href = 'index.html'; // In real app, this would be admin.html
        }, 1500);
        
    } catch (error) {
        showNotification(error.message || 'Invalid official credentials. Please verify your access code.', 'error');
    } finally {
        setLoadingState(submitBtn, false);
    }
}

// Validate sign up form
function validateSignUpForm(userData) {
    let isValid = true;
    
    // Full name validation
    if (!userData.fullName || userData.fullName.length < 2) {
        showFieldError('fullName', 'Please enter your full name');
        isValid = false;
    }
    
    // Email validation
    if (!isValidEmail(userData.email)) {
        showFieldError('email', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Phone validation
    if (!isValidPhone(userData.phone)) {
        showFieldError('phone', 'Please enter a valid phone number');
        isValid = false;
    }
    
    // Password validation
    const passwordStrength = getPasswordStrength(userData.password);
    if (passwordStrength.score < 3) {
        showFieldError('password', 'Password is too weak. ' + passwordStrength.feedback);
        isValid = false;
    }
    
    // Confirm password validation
    if (userData.password !== userData.confirmPassword) {
        showFieldError('confirmPassword', 'Passwords do not match');
        isValid = false;
    }
    
    // Terms validation
    const termsCheckbox = document.getElementById('terms');
    if (termsCheckbox && !termsCheckbox.checked) {
        showNotification('Please accept the Terms of Service and Privacy Policy', 'error');
        isValid = false;
    }
    
    return isValid;
}

// Validate login form
function validateLoginForm(loginData) {
    let isValid = true;
    
    if (!isValidEmail(loginData.email)) {
        showFieldError('userEmail', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (!loginData.password || loginData.password.length < 6) {
        showFieldError('userPassword', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    return isValid;
}

// Validate official login form
function validateOfficialLoginForm(officialData) {
    let isValid = true;
    
    if (!isValidEmail(officialData.email)) {
        showFieldError('officialEmail', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (!officialData.officialCode || officialData.officialCode.length < 8) {
        showFieldError('officialCode', 'Please enter a valid official access code');
        isValid = false;
    }
    
    if (!officialData.password || officialData.password.length < 6) {
        showFieldError('officialPassword', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    return isValid;
}

// Validate individual field
function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    
    clearFieldError(field.id);
    
    switch (field.type) {
        case 'email':
            if (value && !isValidEmail(value)) {
                showFieldError(field.id, 'Please enter a valid email address');
            }
            break;
        case 'tel':
            if (value && !isValidPhone(value)) {
                showFieldError(field.id, 'Please enter a valid phone number');
            }
            break;
        case 'password':
            if (field.name === 'password' && value) {
                checkPasswordStrength(e);
            }
            break;
    }
}

// Clear field error
function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    if (field) {
        const formGroup = field.closest('.form-group');
        formGroup.classList.remove('error');
        
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
    }
}

// Show field error
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (field) {
        const formGroup = field.closest('.form-group');
        formGroup.classList.add('error');
        
        // Remove existing error message
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Add new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        formGroup.appendChild(errorDiv);
    }
}

// Check password strength
function checkPasswordStrength(e) {
    const password = e.target.value;
    const strength = getPasswordStrength(password);
    const field = e.target;
    const formGroup = field.closest('.form-group');
    
    // Remove existing strength indicator
    const existingIndicator = formGroup.querySelector('.password-strength');
    if (existingIndicator) {
        existingIndicator.remove();
    }
    
    if (password.length > 0) {
        const strengthDiv = document.createElement('div');
        strengthDiv.className = `password-strength strength-${strength.level}`;
        strengthDiv.innerHTML = `
            <div class="strength-bar">
                <div class="strength-fill" style="width: ${(strength.score / 4) * 100}%"></div>
            </div>
            <span class="strength-text">${strength.text}</span>
        `;
        formGroup.appendChild(strengthDiv);
    }
}

// Get password strength
function getPasswordStrength(password) {
    let score = 0;
    let feedback = [];
    
    if (password.length >= 8) score++;
    else feedback.push('Use at least 8 characters');
    
    if (/[a-z]/.test(password)) score++;
    else feedback.push('Add lowercase letters');
    
    if (/[A-Z]/.test(password)) score++;
    else feedback.push('Add uppercase letters');
    
    if (/[0-9]/.test(password)) score++;
    else feedback.push('Add numbers');
    
    if (/[^A-Za-z0-9]/.test(password)) score++;
    else feedback.push('Add special characters');
    
    const levels = ['very-weak', 'weak', 'fair', 'good', 'strong'];
    const texts = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    
    return {
        score: Math.min(score, 4),
        level: levels[Math.min(score, 4)],
        text: texts[Math.min(score, 4)],
        feedback: feedback.join(', ')
    };
}

// Check password match
function checkPasswordMatch(e) {
    const confirmPassword = e.target.value;
    const password = document.getElementById('password').value;
    
    clearFieldError('confirmPassword');
    
    if (confirmPassword && password !== confirmPassword) {
        showFieldError('confirmPassword', 'Passwords do not match');
    }
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

// Set loading state for button
function setLoadingState(button, loading) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Simulate authentication API calls
async function simulateAuthAPI(action, data) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate different responses based on action
    switch (action) {
        case 'signup':
            if (data.email === 'existing@example.com') {
                throw new Error('An account with this email already exists');
            }
            return { success: true, message: 'Account created successfully' };
            
        case 'login':
            if (data.email === 'user@example.com' && data.password === 'password123') {
                return { success: true, token: 'mock-jwt-token', user: { email: data.email } };
            }
            throw new Error('Invalid email or password');
            
        case 'official-login':
            if (data.email === 'official@city.gov' && data.officialCode === 'OFFICIAL2024' && data.password === 'admin123') {
                return { success: true, token: 'mock-admin-token', user: { email: data.email, role: 'official' } };
            }
            throw new Error('Invalid official credentials or access code');
            
        default:
            throw new Error('Unknown action');
    }
}

// Google Sign In
function signInWithGoogle() {
    showNotification('Google Sign In integration coming soon!', 'info');
}

// Google Sign Up
function signUpWithGoogle() {
    showNotification('Google Sign Up integration coming soon!', 'info');
}

// Forgot Password
function forgotPassword() {
    const email = prompt('Please enter your email address:');
    if (email && isValidEmail(email)) {
        showNotification('Password reset link sent to your email!', 'success');
    } else if (email) {
        showNotification('Please enter a valid email address', 'error');
    }
}

// Show notification (reused from main.js)
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8',
        color: 'white',
        padding: '1rem 1.5rem',
        borderRadius: '10px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
        zIndex: '10000',
        transform: 'translateX(400px)',
        transition: 'transform 0.3s ease',
        maxWidth: '300px',
        wordWrap: 'break-word'
    });
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Get notification icon
function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'info': 'info-circle',
        'warning': 'exclamation-triangle'
    };
    return icons[type] || 'info-circle';
}

// Make functions globally available
window.switchTab = switchTab;
window.togglePassword = togglePassword;
window.signInWithGoogle = signInWithGoogle;
window.signUpWithGoogle = signUpWithGoogle;
window.forgotPassword = forgotPassword;
