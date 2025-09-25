// Admin dashboard functionality

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin (in a real app, this would be server-side verification)
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    if (userData.userType !== 'admin' && userData.email !== 'admin@resolveai.com') {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'dashboard.html';
        return;
    }
    
    loadAdminData();
});

function loadAdminData() {
    // In a real application, this would fetch data from the server
    updateStatistics();
    loadRecentActivity();
}

function updateStatistics() {
    // Simulate real-time statistics updates
    const stats = {
        totalUsers: Math.floor(Math.random() * 100) + 1200,
        activeCases: Math.floor(Math.random() * 20) + 80,
        resolvedCases: Math.floor(Math.random() * 50) + 450,
        activeMediators: Math.floor(Math.random() * 5) + 20,
        successRate: (Math.random() * 5 + 90).toFixed(1)
    };
    
    // Update DOM elements if they exist
    const elements = {
        totalUsers: document.querySelector('.stat-card:nth-child(1) .stat-number'),
        activeCases: document.querySelector('.stat-card:nth-child(2) .stat-number'),
        resolvedCases: document.querySelector('.stat-card:nth-child(3) .stat-number'),
        activeMediators: document.querySelector('.stat-card:nth-child(4) .stat-number'),
        successRate: document.querySelector('.stat-card:nth-child(5) .stat-number')
    };
    
    Object.keys(elements).forEach(key => {
        if (elements[key]) {
            elements[key].textContent = key === 'successRate' ? stats[key] + '%' : stats[key];
        }
    });
}

function loadRecentActivity() {
    // Simulate loading recent platform activity
    console.log('Loading recent admin activity...');
}

function editUser(userId) {
    // Simulate user editing functionality
    const action = prompt(`Edit user ${userId}. Enter new status (active/suspended/banned):`);
    
    if (action && ['active', 'suspended', 'banned'].includes(action.toLowerCase())) {
        showNotification(`User ${userId} status updated to ${action}`, 'success');
    } else if (action) {
        showNotification('Invalid status. Please use: active, suspended, or banned', 'error');
    }
}

function assignMediator(caseId) {
    // Simulate mediator assignment
    const mediators = ['Jane Smith', 'Robert Johnson', 'Maria Garcia', 'David Chen'];
    const randomMediator = mediators[Math.floor(Math.random() * mediators.length)];
    
    const confirmed = confirm(`Assign case ${caseId} to mediator ${randomMediator}?`);
    
    if (confirmed) {
        showNotification(`Case ${caseId} assigned to ${randomMediator}`, 'success');
        
        // Update the UI to reflect the assignment
        setTimeout(() => {
            location.reload(); // In a real app, update the specific row
        }, 1500);
    }
}

function viewAllUsers() {
    // Simulate navigation to full user management page
    showNotification('Loading full user management interface...', 'info');
    // In a real app: window.location.href = 'admin-users.html';
}

function viewAllCases() {
    // Simulate navigation to full case management page
    showNotification('Loading full case management interface...', 'info');
    // In a real app: window.location.href = 'admin-cases.html';
}

function generateReport() {
    // Simulate report generation
    showNotification('Generating platform analytics report...', 'info');
    
    setTimeout(() => {
        showNotification('Report generated successfully!', 'success');
        
        // Simulate file download
        const reportData = {
            generatedAt: new Date().toISOString(),
            totalUsers: 1247,
            activeCases: 89,
            resolvedCases: 456,
            successRate: '95%',
            averageResolutionTime: '8.5 days'
        };
        
        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'resolveai-analytics-report.json';
        link.click();
    }, 2000);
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

// Auto-refresh statistics every 30 seconds
setInterval(updateStatistics, 30000);