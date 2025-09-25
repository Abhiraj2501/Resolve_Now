// Enhanced Animations and Interactions for ResolveNOW

// Scroll Reveal Animation Observer
class ScrollRevealObserver {
    constructor() {
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            }
        );
        this.init();
    }

    init() {
        // Observe all elements with scroll reveal classes
        const revealElements = document.querySelectorAll(
            '.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale'
        );
        
        revealElements.forEach(element => {
            this.observer.observe(element);
        });
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Unobserve after revealing to improve performance
                this.observer.unobserve(entry.target);
            }
        });
    }
}

// Button Ripple Effect
class RippleEffect {
    constructor() {
        this.init();
    }

    init() {
        const buttons = document.querySelectorAll('.btn-primary, .btn-secondary');
        buttons.forEach(button => {
            button.addEventListener('click', (e) => this.createRipple(e));
        });
    }

    createRipple(event) {
        const button = event.currentTarget;
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const ripple = document.createElement('span');
        ripple.classList.add('btn-ripple');
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';

        // Remove existing ripples
        const existingRipples = button.querySelectorAll('.btn-ripple');
        existingRipples.forEach(r => r.remove());

        button.appendChild(ripple);

        // Remove ripple after animation
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
}

// Floating Particles Animation
class FloatingParticles {
    constructor() {
        this.particles = [];
        this.init();
    }

    init() {
        // Add particles to hero section
        const hero = document.querySelector('.hero');
        if (hero) {
            this.createParticles(hero, 15);
        }

        // Add particles to chatbot section
        const chatSection = document.querySelector('#chatbox');
        if (chatSection) {
            this.createParticles(chatSection.parentElement, 8);
        }
    }

    createParticles(container, count) {
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 6 + 2}px;
                height: ${Math.random() * 6 + 2}px;
                background: rgba(44, 165, 141, ${Math.random() * 0.5 + 0.2});
                border-radius: 50%;
                pointer-events: none;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: floatingParticles ${Math.random() * 10 + 15}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
                z-index: 1;
            `;
            container.appendChild(particle);
            this.particles.push(particle);
        }
    }
}

// Enhanced Typing Animation for Chatbot
class TypingAnimation {
    constructor() {
        this.init();
    }

    init() {
        // Override the existing sendMessage function to add typing animation
        if (window.sendMessage) {
            this.enhanceSendMessage();
        }
    }

    enhanceSendMessage() {
        const originalSendMessage = window.sendMessage;
        
        window.sendMessage = async function() {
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

            // Display user message with animation
            const userMessageDiv = document.createElement('div');
            userMessageDiv.className = 'user-message chat-message';
            userMessageDiv.style.cssText = `
                margin-bottom: var(--space-4); 
                text-align: right;
                opacity: 0;
                transform: translateX(50px);
            `;
            userMessageDiv.innerHTML = `
                <div style="display: inline-block; background: var(--gradient-primary); color: white; padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); max-width: 70%; text-align: left; box-shadow: var(--shadow-md);">
                    <div class="message-header" style="font-weight: 600; margin-bottom: var(--space-1); opacity: 0.9;">You</div>
                    <div class="message-content" style="line-height: 1.6;">${userText}</div>
                </div>
            `;
            
            chatbox.appendChild(userMessageDiv);
            
            // Animate user message
            setTimeout(() => {
                userMessageDiv.style.opacity = '1';
                userMessageDiv.style.transform = 'translateX(0)';
                userMessageDiv.style.transition = 'all 0.3s ease-out';
            }, 10);
            
            inputField.value = "";

            // Display enhanced loading message with typing dots
            const loadingDiv = document.createElement('div');
            loadingDiv.id = 'loading';
            loadingDiv.className = 'bot-message chat-message';
            loadingDiv.style.cssText = `
                margin-bottom: var(--space-4);
                opacity: 0;
                transform: translateX(-50px);
            `;
            loadingDiv.innerHTML = `
                <div style="background: var(--gradient-card); padding: var(--space-4); border-radius: var(--radius-lg); border-left: 4px solid var(--accent-secondary); max-width: 70%; box-shadow: var(--shadow-md);">
                    <div class="message-header" style="font-weight: 600; color: var(--accent-secondary); margin-bottom: var(--space-2); display: flex; align-items: center; gap: var(--space-2);">
                        <span>🤖</span>
                        <span>AI Assistant</span>
                    </div>
                    <div class="message-content" style="color: var(--primary-700); line-height: 1.6; display: flex; align-items: center; gap: 10px;">
                        <span>Analyzing your dispute...</span>
                        <div class="typing-indicator">
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                        </div>
                    </div>
                </div>
            `;
            
            chatbox.appendChild(loadingDiv);
            
            // Animate loading message
            setTimeout(() => {
                loadingDiv.style.opacity = '1';
                loadingDiv.style.transform = 'translateX(0)';
                loadingDiv.style.transition = 'all 0.3s ease-out';
            }, 300);
            
            chatbox.scrollTop = chatbox.scrollHeight;

            // Continue with original API call logic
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
                        "Authorization": `Bearer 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`,
                        "Content-Type": "application/json",
                        "HTTP-Referer": window.location.origin,
                        "X-Title": "ResolveNOW ODR Platform"
                    },
                    body: JSON.stringify({
                        model: "mistralai/Mistral-7B-Instruct-v0.1",
                        messages: [
                            { role: "system", content: systemPrompt },
                            { role: "user", content: userPrompt }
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
                
                // Remove loading message
                document.getElementById("loading").remove();
                
                // Display AI response with typewriter effect
                const responseDiv = document.createElement('div');
                responseDiv.className = 'bot-message chat-message';
                responseDiv.style.cssText = `
                    margin-bottom: var(--space-4);
                    opacity: 0;
                    transform: translateX(-50px);
                `;
                responseDiv.innerHTML = `
                    <div style="background: var(--gradient-card); padding: var(--space-4); border-radius: var(--radius-lg); border-left: 4px solid var(--accent-secondary); max-width: 80%; box-shadow: var(--shadow-lg);">
                        <div class="message-header" style="font-weight: 600; color: var(--accent-secondary); margin-bottom: var(--space-3); display: flex; align-items: center; gap: var(--space-2);">
                            <span>🤖</span>
                            <span>AI Mediator</span>
                            <span style="font-size: var(--text-xs); opacity: 0.7; margin-left: auto;">✨ AI-Powered Analysis</span>
                        </div>
                        <div class="message-content" style="color: var(--primary-800); line-height: 1.7; white-space: pre-wrap;">${aiText}</div>
                    </div>
                `;
                
                chatbox.appendChild(responseDiv);
                
                // Animate response
                setTimeout(() => {
                    responseDiv.style.opacity = '1';
                    responseDiv.style.transform = 'translateX(0)';
                    responseDiv.style.transition = 'all 0.3s ease-out';
                }, 10);

            } catch (error) {
                console.error("Chatbot API Error:", error);
                document.getElementById("loading").remove();
                
                const errorDiv = document.createElement('div');
                errorDiv.className = 'bot-message error-message chat-message';
                errorDiv.innerHTML = `
                    <div style="background: linear-gradient(145deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.05) 100%); padding: var(--space-4); border-radius: var(--radius-lg); border-left: 4px solid #ef4444; max-width: 70%; box-shadow: var(--shadow-md);">
                        <div class="message-header" style="font-weight: 600; color: #ef4444; margin-bottom: var(--space-2); display: flex; align-items: center; gap: var(--space-2);">
                            <span>⚠️</span>
                            <span>System Error</span>
                        </div>
                        <div class="message-content" style="color: var(--primary-700); line-height: 1.6;">
                            I'm currently experiencing technical difficulties. Please try again in a moment.
                            <br><br>
                            <small style="opacity: 0.7;">Error: ${error.message}</small>
                        </div>
                    </div>
                `;
                chatbox.appendChild(errorDiv);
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
        };
    }
}

// Smooth Scroll for Navigation Links
class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
}

// Parallax Effect for Hero Section
class ParallaxEffect {
    constructor() {
        this.init();
    }

    init() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            
            const blobs = hero.querySelectorAll('.hero-blob');
            blobs.forEach((blob, index) => {
                const speed = (index + 1) * 0.3;
                blob.style.transform = `translateY(${rate * speed}px)`;
            });
        });
    }
}

// Initialize all animations when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all animation classes
    new ScrollRevealObserver();
    new RippleEffect();
    new FloatingParticles();
    new TypingAnimation();
    new SmoothScroll();
    new ParallaxEffect();

    // Add performance optimization for animations
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.body.classList.add('reduce-motion');
    }

    console.log('🎨 Enhanced animations initialized for ResolveNOW');
});

// Export for use in other scripts
window.ResolveAnimations = {
    ScrollRevealObserver,
    RippleEffect,
    FloatingParticles,
    TypingAnimation,
    SmoothScroll,
    ParallaxEffect
};
