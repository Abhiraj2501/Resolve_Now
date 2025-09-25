// Profile page functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!localStorage.getItem('isLoggedIn')) {
        window.location.href = 'login.html';
        return;
    }

    // Load user data
    loadUserData();
    
    // Setup form handlers
    setupProfileForm();
    setupPasswordForm();
    setupNotificationForm();
});

function loadUserData() {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    
    // Update welcome message
    const userWelcome = document.getElementById('userWelcome');
    if (userWelcome) {
        userWelcome.textContent = `Welcome, ${userData.fullName || 'User'}`;
    }
    
    // Populate form fields
    if (userData.fullName) document.getElementById('fullName').value = userData.fullName;
    if (userData.email) document.getElementById('email').value = userData.email;
    if (userData.phone) document.getElementById('phone').value = userData.phone;
    if (userData.userType) document.getElementById('userType').value = userData.userType;
    if (userData.licenseNumber) document.getElementById('licenseNumber').value = userData.licenseNumber;
    
    // Show license field if applicable
    if (userData.userType === 'lawyer' || userData.userType === 'mediator') {
        document.getElementById('licenseGroup').style.display = 'block';
    }
}

function setupProfileForm() {
    const profileForm = document.getElementById('profileForm');
    
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const updatedData = Object.fromEntries(formData.entries());
        
        // Get existing user data
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        // Update with new data
        const newUserData = { ...userData, ...updatedData };
        
        // Save to localStorage
        localStorage.setItem('userData', JSON.stringify(newUserData));
        
        showNotification('Profile updated successfully!', 'success');
    });
}

function setupPasswordForm() {
    const passwordForm = document.getElementById('passwordForm');
    
    passwordForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Basic validation
        if (newPassword !== confirmPassword) {
            showNotification('New passwords do not match!', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            showNotification('Password must be at least 6 characters long!', 'error');
            return;
        }
        
        // In a real app, verify current password
        showNotification('Password changed successfully!', 'success');
        this.reset();
    });
}

function setupNotificationForm() {
    const notificationForm = document.getElementById('notificationForm');
    
    notificationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const preferences = {
            emailNotifications: document.getElementById('emailNotifications').checked,
            smsNotifications: document.getElementById('smsNotifications').checked,
            marketingEmails: document.getElementById('marketingEmails').checked
        };
        
        // Save preferences
        localStorage.setItem('notificationPreferences', JSON.stringify(preferences));
        
        showNotification('Notification preferences saved!', 'success');
    });
}

function downloadData() {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const userCases = JSON.parse(localStorage.getItem('userCases') || '[]');
    
    const dataExport = {
        profile: userData,
        cases: userCases,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(dataExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'resolveai-data-export.json';
    link.click();
    
    showNotification('Data export downloaded successfully!', 'success');
}

function deactivateAccount() {
    const confirmed = confirm('Are you sure you want to deactivate your account? This action cannot be undone.');
    
    if (confirmed) {
        const finalConfirm = confirm('This will permanently delete all your data. Are you absolutely sure?');
        
        if (finalConfirm) {
            // Clear all user data
            localStorage.removeItem('userData');
            localStorage.removeItem('userCases');
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('notificationPreferences');
            
            alert('Your account has been deactivated. You will now be redirected to the homepage.');
            window.location.href = 'index.html';
        }
    }
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'login.html';
}

// Show notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        max-width: 350px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    const colors = {
        success: '#28A745',
        error: '#DC3545',
        warning: '#FFC107',
        info: '#2CA58D'
    };
    
    notification.style.background = colors[type] || colors.info;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 4000);
}