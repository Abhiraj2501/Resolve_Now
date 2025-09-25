
// Utility functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Authentication helpers
function checkAuth() {
    return localStorage.getItem('isLoggedIn') === 'true';
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('userData') || '{}');
}

function redirectIfNotLoggedIn() {
    if (!checkAuth()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Database functions - using localStorage for now

// Case management functions
function generateCaseId() {
    const prefix = 'ODR';
    const timestamp = Date.now().toString().slice(-6);
    return prefix + timestamp;
}

async function saveCaseToStorage(caseData) {
    try {
        // Try Firebase first
        if (window.FirebaseAuth && window.FirebaseAuth.saveCase) {
            const result = await window.FirebaseAuth.saveCase(caseData);
            if (result.success) {
                return result.caseId;
            }
        }
    } catch (error) {
        console.error('Firebase save failed, using localStorage:', error);
    }
    
    // Fallback to localStorage
    const existingCases = JSON.parse(localStorage.getItem('userCases') || '[]');
    existingCases.push(caseData);
    localStorage.setItem('userCases', JSON.stringify(existingCases));
    return caseData.id;
}

async function getCaseById(caseId) {
    // Using localStorage
    const cases = JSON.parse(localStorage.getItem('userCases') || '[]');
    return cases.find(c => c.id === caseId);
}

async function updateCaseStatus(caseId, newStatus) {
    // Using localStorage
    const cases = JSON.parse(localStorage.getItem('userCases') || '[]');
    const caseIndex = cases.findIndex(c => c.id === caseId);
    
    if (caseIndex !== -1) {
        cases[caseIndex].status = newStatus;
        cases[caseIndex].lastUpdated = new Date().toISOString();
        localStorage.setItem('userCases', JSON.stringify(cases));
        return true;
    }
    return false;
}

async function getUserCases(userId) {
    try {
        // Try Firebase first
        if (window.FirebaseAuth && window.FirebaseAuth.getUserCases) {
            const result = await window.FirebaseAuth.getUserCases();
            if (result.success) {
                return result.cases;
            }
        }
    } catch (error) {
        console.error('Firebase get cases failed, using localStorage:', error);
    }
    
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('userCases') || '[]');
}

// AI simulation functions
function simulateAIAnalysis(disputeData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const analysis = {
                category: disputeData.disputeType || 'General',
                complexity: Math.random() > 0.5 ? 'Medium' : 'Low',
                estimatedDays: Math.floor(Math.random() * 14) + 7,
                keyIssues: [
                    'Documentation review required',
                    'Timeline verification needed',
                    'Settlement amount assessment'
                ],
                suggestions: [
                    'Consider mediation as first step',
                    'Gather additional evidence',
                    'Explore compromise solutions'
                ]
            };
            resolve(analysis);
        }, 2000);
    });
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
    `;
    
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    
    notification.style.background = colors[type] || colors.info;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
`;
document.head.appendChild(style);

// Form validation helpers
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone.replace(/\s/g, ''));
}

function validatePassword(password) {
    return password.length >= 6;
}

// File upload helpers
function validateFileType(file, allowedTypes) {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    return allowedTypes.includes(fileExtension);
}

function validateFileSize(file, maxSizeMB = 10) {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
}

// Demo data generators
function generateDemoCase() {
    const types = ['consumer', 'employment', 'contract', 'property'];
    const statuses = ['Pending', 'Active', 'Resolved'];
    
    return {
        id: generateCaseId(),
        title: 'Sample Dispute Case',
        disputeType: types[Math.floor(Math.random() * types.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        disputeAmount: Math.floor(Math.random() * 10000) + 1000,
        submittedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'This is a sample dispute case for demonstration purposes.',
        desiredOutcome: 'Fair resolution and compensation for damages.'
    };
}

// Initialize demo data if needed
function initializeDemoData() {
    if (!localStorage.getItem('demoDataInitialized')) {
        const demoCases = [generateDemoCase(), generateDemoCase()];
        localStorage.setItem('userCases', JSON.stringify(demoCases));
        localStorage.setItem('demoDataInitialized', 'true');
    }
}

// Export functions for use in other scripts
window.ResolveAI = {
    formatDate,
    formatCurrency,
    checkAuth,
    getCurrentUser,
    redirectIfNotLoggedIn,
    generateCaseId,
    saveCaseToStorage,
    getCaseById,
    updateCaseStatus,
    getUserCases,
    simulateAIAnalysis,
    showNotification,
    validateEmail,
    validatePhone,
    validatePassword,
    validateFileType,
    validateFileSize,
    generateDemoCase,
    initializeDemoData
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Initialize demo data for new users
    if (checkAuth()) {
        initializeDemoData();
    }
    
    // Initialize starter prompts for chatbot
    setTimeout(addStarterPrompts, 1000);
});

// ⚠️ SECURITY WARNING: API key should be moved to backend for production
const API_KEY = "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";
const MODEL = "mistralai/Mistral-7B-Instruct-v0.1";

async function sendMessage() {
    const inputField = document.getElementById("userInput");
    const chatbox = document.getElementById("chatbox");
    const sendBtn = document.getElementById("sendBtn");
    const userText = inputField.value.trim();
    
    if (!userText) {
        inputField.focus();
        return;
    }

    // Disable input and button during processing
    inputField.disabled = true;
    if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.classList.add('loading');
    }

    // Display user message
    chatbox.innerHTML += `
        <div class="user-message" style="margin-bottom: var(--space-4); text-align: right;">
            <div style="display: inline-block; background: var(--gradient-primary); color: white; padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); max-width: 70%; text-align: left; box-shadow: var(--shadow-md);">
                <div class="message-header" style="font-weight: 600; margin-bottom: var(--space-1); opacity: 0.9;">You</div>
                <div class="message-content" style="line-height: 1.6;">${userText}</div>
            </div>
        </div>
    `;
    inputField.value = "";

    // Display loading message
    chatbox.innerHTML += `
        <div id="loading" class="bot-message" style="margin-bottom: var(--space-4);">
            <div style="background: var(--gradient-card); padding: var(--space-4); border-radius: var(--radius-lg); border-left: 4px solid var(--accent-secondary); max-width: 70%; box-shadow: var(--shadow-md);">
                <div class="message-header" style="font-weight: 600; color: var(--accent-secondary); margin-bottom: var(--space-2); display: flex; align-items: center; gap: var(--space-2);">
                    <span>🤖</span>
                    <span>AI Assistant</span>
                </div>
                <div class="message-content" style="color: var(--primary-700); line-height: 1.6;">
                    <span class="animate-pulse">🔍 Analyzing your dispute and generating settlement recommendations...</span>
                </div>
            </div>
        </div>
    `;
    chatbox.scrollTop = chatbox.scrollHeight;

    try {
        const systemPrompt = `You are an expert AI mediator for ResolveNOW, an Online Dispute Resolution platform. Your role is to:

1. Analyze disputes objectively and impartially
2. Provide practical, fair settlement recommendations
3. Suggest 2-4 realistic resolution options based on the situation
4. Keep responses concise but comprehensive
5. Maintain a professional, empathetic tone
6. Focus on win-win solutions when possible

Always structure your response with:
- Brief analysis of the dispute
- Numbered settlement options
- Next steps recommendation`;

        const userPrompt = `Please analyze this dispute and provide settlement recommendations:

Dispute Details: ${userText}

Please provide your analysis and settlement options.`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": window.location.origin,
                "X-Title": "ResolveNOW ODR Platform"
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    {
                        role: "system",
                        content: systemPrompt
                    },
                    {
                        role: "user",
                        content: userPrompt
                    }
                ],
                max_tokens: 400,
                temperature: 0.7,
                top_p: 1,
                frequency_penalty: 0,
                presence_penalty: 0
            }),
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        let aiText = "";

        if (data?.choices?.length > 0 && data.choices[0]?.message?.content) {
            aiText = data.choices[0].message.content.trim();
        } else {
            throw new Error("Invalid API response format");
        }
        
        // Display AI response
        document.getElementById("loading").remove();
        chatbox.innerHTML += `
            <div class="bot-message" style="margin-bottom: var(--space-4);">
                <div style="background: var(--gradient-card); padding: var(--space-4); border-radius: var(--radius-lg); border-left: 4px solid var(--accent-secondary); max-width: 80%; box-shadow: var(--shadow-lg);">
                    <div class="message-header" style="font-weight: 600; color: var(--accent-secondary); margin-bottom: var(--space-3); display: flex; align-items: center; gap: var(--space-2);">
                        <span>🤖</span>
                        <span>AI Mediator</span>
                        <span style="font-size: var(--text-xs); opacity: 0.7; margin-left: auto;">✨ AI-Powered Analysis</span>
                    </div>
                    <div class="message-content" style="color: var(--primary-800); line-height: 1.7; white-space: pre-wrap;">${aiText}</div>
                </div>
            </div>
        `;

    } catch (error) {
        // Handle errors
        console.error("Chatbot API Error:", error);
        document.getElementById("loading").remove();
        chatbox.innerHTML += `
            <div class="bot-message error-message" style="margin-bottom: var(--space-4);">
                <div style="background: linear-gradient(145deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.05) 100%); padding: var(--space-4); border-radius: var(--radius-lg); border-left: 4px solid #ef4444; max-width: 70%; box-shadow: var(--shadow-md);">
                    <div class="message-header" style="font-weight: 600; color: #ef4444; margin-bottom: var(--space-2); display: flex; align-items: center; gap: var(--space-2);">
                        <span>⚠️</span>
                        <span>System Error</span>
                    </div>
                    <div class="message-content" style="color: var(--primary-700); line-height: 1.6;">
                        I'm currently experiencing technical difficulties connecting to the AI service. Please try again in a moment or contact our support team if the issue persists.
                        <br><br>
                        <small style="opacity: 0.7;">Error: ${error.message}</small>
                    </div>
                </div>
            </div>
        `;
    }

    // Re-enable input and button
    inputField.disabled = false;
    if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.classList.remove('loading');
    }
    inputField.focus();

    // Auto-scroll to the bottom
    chatbox.scrollTop = chatbox.scrollHeight;
}

// Add some helpful starter prompts
function addStarterPrompts() {
    const chatbox = document.getElementById("chatbox");
    if (chatbox && chatbox.children.length <= 1) {
        chatbox.innerHTML += `
            <div style="margin-bottom: var(--space-4); text-align: center;">
                <div style="margin-bottom: var(--space-3);">
                    <small style="color: var(--primary-500); font-weight: 500;">💡 Try asking about these common disputes:</small>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: var(--space-2); justify-content: center;">
                    <button onclick="document.getElementById('userInput').value='I have a dispute with my landlord about security deposit'; sendMessage();" 
                            style="background: var(--primary-100); color: var(--primary-700); border: 1px solid var(--primary-200); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); font-size: var(--text-xs); cursor: pointer; transition: all var(--transition-normal);"
                            onmouseover="this.style.background='var(--primary-200)'"
                            onmouseout="this.style.background='var(--primary-100)'">
                        🏠 Landlord Dispute
                    </button>
                    <button onclick="document.getElementById('userInput').value='I bought a defective product online and the seller refuses to refund'; sendMessage();" 
                            style="background: var(--primary-100); color: var(--primary-700); border: 1px solid var(--primary-200); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); font-size: var(--text-xs); cursor: pointer; transition: all var(--transition-normal);"
                            onmouseover="this.style.background='var(--primary-200)'"
                            onmouseout="this.style.background='var(--primary-100)'">
                        🛒 Product Refund
                    </button>
                    <button onclick="document.getElementById('userInput').value='My employer owes me unpaid wages from last month'; sendMessage();" 
                            style="background: var(--primary-100); color: var(--primary-700); border: 1px solid var(--primary-200); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); font-size: var(--text-xs); cursor: pointer; transition: all var(--transition-normal);"
                            onmouseover="this.style.background='var(--primary-200)'"
                            onmouseout="this.style.background='var(--primary-100)'">
                        💼 Wage Dispute
                    </button>
                </div>
            </div>
        `;
    }
}

// Initialize starter prompts when page loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(addStarterPrompts, 1000);
});