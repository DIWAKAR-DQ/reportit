// Chat with AI JavaScript for ReportIt Application

// OpenRouter API Configuration (Dummy keys for demo)
const OPENROUTER_CONFIG = {
    apiKey: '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',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'anthropic/claude-3-haiku',
    headers: {
        'Authorization': 'Bearer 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',
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://reportit-demo.com',
        'X-Title': 'ReportIt AI Assistant'
    }
};

// Global variables
let chatHistory = [];
let isTyping = false;
let recognition = null;
let isRecording = false;
let messageCount = 0;

// Initialize the chat page
document.addEventListener('DOMContentLoaded', function() {
    initializeChat();
    setupEventListeners();
    setupSpeechRecognition();
    loadChatHistory();
});

// Initialize chat functionality
function initializeChat() {
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    
    // Auto-resize textarea
    if (messageInput) {
        messageInput.addEventListener('input', autoResizeTextarea);
        messageInput.addEventListener('keydown', handleKeyDown);
    }
    
    // Hide suggestions after first message
    if (chatHistory.length > 1) {
        hideSuggestions();
    }
    
    // Focus on input
    if (messageInput) {
        messageInput.focus();
    }
}

// Setup event listeners
function setupEventListeners() {
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const voiceBtn = document.getElementById('voiceBtn');
    const attachBtn = document.getElementById('attachBtn');
    
    if (sendBtn) sendBtn.addEventListener('click', sendMessage);
    if (voiceBtn) voiceBtn.addEventListener('click', toggleVoiceInput);
    if (attachBtn) attachBtn.addEventListener('click', attachFile);
    
    // Real-time input suggestions
    if (messageInput) {
        messageInput.addEventListener('input', showInputSuggestions);
        messageInput.addEventListener('blur', hideInputSuggestions);
    }
}

// Handle keyboard shortcuts
function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

// Auto-resize textarea
function autoResizeTextarea() {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    
    // Update send button state
    updateSendButton();
}

// Update send button state
function updateSendButton() {
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    
    if (sendBtn && messageInput) {
        const hasText = messageInput.value.trim().length > 0;
        sendBtn.disabled = !hasText || isTyping;
        
        if (hasText && !isTyping) {
            sendBtn.style.background = 'var(--orange)';
            sendBtn.style.transform = 'scale(1)';
        } else {
            sendBtn.style.background = '#ccc';
            sendBtn.style.transform = 'scale(0.9)';
        }
    }
}

// Send message function
async function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    if (!message || isTyping) return;
    
    // Clear input
    messageInput.value = '';
    messageInput.style.height = 'auto';
    updateSendButton();
    
    // Hide suggestions after first message
    hideSuggestions();
    
    // Add user message to chat
    addMessage(message, 'user');
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // Get AI response
        const response = await getAIResponse(message);
        
        // Hide typing indicator
        hideTypingIndicator();
        
        // Add AI response to chat
        addMessage(response, 'ai');
        
    } catch (error) {
        console.error('Error getting AI response:', error);
        hideTypingIndicator();
        
        // Show error message
        const errorMessage = "I'm sorry, I'm having trouble connecting right now. This is a demo with dummy API keys. In a real implementation, I would be powered by advanced AI to help you with city issues and complaints.";
        addMessage(errorMessage, 'ai');
    }
    
    // Save chat history
    saveChatHistory();
}

// Send suggestion
function sendSuggestion(suggestionText) {
    const messageInput = document.getElementById('messageInput');
    messageInput.value = suggestionText;
    messageInput.focus();
    updateSendButton();
    sendMessage();
}

// Add message to chat
function addMessage(content, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-${sender === 'user' ? 'user' : 'robot'}"></i>
        </div>
        <div class="message-content">
            <div class="message-bubble">
                ${formatMessageContent(content)}
            </div>
            <div class="message-time">${timestamp}</div>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Add to history
    chatHistory.push({
        content: content,
        sender: sender,
        timestamp: new Date().toISOString()
    });
    
    messageCount++;
}

// Format message content (handle markdown, links, etc.)
function formatMessageContent(content) {
    // Convert line breaks to <br>
    content = content.replace(/\n/g, '<br>');
    
    // Convert **bold** to <strong>
    content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert *italic* to <em>
    content = content.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Convert URLs to links
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    content = content.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    
    return content;
}

// Get AI response (using OpenRouter API with dummy implementation)
async function getAIResponse(userMessage) {
    // Since we're using dummy keys, we'll simulate the API call and provide contextual responses
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2000));
    
    // Generate contextual response based on user input
    return generateContextualResponse(userMessage);
}

// Generate contextual responses for demo
function generateContextualResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    // Water leak related
    if (message.includes('water') || message.includes('leak')) {
        return `To report a water leak:

1. **Take photos** of the leak and surrounding area
2. **Note the exact location** - street address or nearest landmark
3. **Describe the severity** - is it a small drip or major flooding?
4. **Use our complaint form** by going to Home → Raise Complaint → Water Leakage
5. **Mark urgency level** - water leaks can cause significant damage

**Average response time:** 24-48 hours for water issues
**Emergency contact:** If it's causing flooding, call city emergency services immediately.

Would you like me to guide you through the reporting process?`;
    }
    
    // Status related
    if (message.includes('status') || message.includes('track')) {
        return `To check your complaint status:

📋 **From the Home Page:**
- Scroll to "Overall Problems" section
- Look for your submitted complaint
- Status indicators show: Pending → Verified → In-Process → Completed

🔍 **Status Meanings:**
- **Pending**: Just submitted, awaiting review
- **Verified**: Confirmed by officials
- **In-Process**: Work has begun
- **Completed**: Issue resolved

💡 **Pro tip**: You'll receive email updates if you enabled notifications when submitting your complaint.

Do you have a specific complaint ID you'd like me to help you track?`;
    }
    
    // Time/duration related
    if (message.includes('long') || message.includes('time') || message.includes('resolve')) {
        return `**Average Resolution Times by Issue Type:**

⚡ **Urgent (24-48 hours):**
- Water leaks, electrical hazards
- Street light outages in high-traffic areas

🔧 **Standard (3-7 days):**
- Potholes, minor road damage
- Garbage collection issues
- Parking violations

🏗️ **Complex (1-4 weeks):**
- Major road repairs
- Construction noise complaints
- Infrastructure improvements

📊 **Current city statistics:**
- 89% of issues resolved within expected timeframe
- Average response time: 2.3 days
- 157 active issues being worked on

**Factors affecting resolution time:**
- Severity and safety impact
- Weather conditions
- Resource availability
- Permit requirements`;
    }
    
    // Information/reporting related
    if (message.includes('information') || message.includes('include') || message.includes('report')) {
        return `**Essential Information for Effective Reports:**

📸 **Photos (Highly Recommended):**
- Clear images of the problem
- Wide shot showing location context
- Close-up of specific damage/issue

📍 **Location Details:**
- Exact address or nearest intersection
- Landmarks (near school, park, etc.)
- GPS coordinates (auto-captured in our app)

📝 **Description Should Include:**
- What exactly is the problem?
- When did you first notice it?
- Is it getting worse?
- Any safety concerns?

⚠️ **Urgency Level:**
- Emergency: Immediate safety hazard
- High: Needs quick attention
- Medium: Should be addressed soon
- Low: Can wait a few days

📞 **Contact Info (Optional):**
- Phone number for updates
- Email notifications preference

**Pro tip:** The more details you provide, the faster we can resolve your issue!`;
    }
    
    // Multiple complaints
    if (message.includes('multiple') || message.includes('track')) {
        return `**Managing Multiple Complaints:**

📱 **Dashboard View:**
- Home page shows all your submitted complaints
- Each complaint has a unique ID (e.g., CR2024001)
- Color-coded status indicators

🔔 **Notification Options:**
- Email updates for each complaint
- SMS notifications for urgent issues
- In-app notifications

📊 **Tracking Features:**
- Sort by date, status, or urgency
- Filter by complaint type
- Search by location or description

💡 **Best Practices:**
- Submit separate complaints for different issues
- Use descriptive titles
- Update contact info if it changes
- Follow up if no response after expected timeframe

**Current limits:** No limit on complaints per user - report as many issues as you see!`;
    }
    
    // Urgency levels
    if (message.includes('urgency') || message.includes('level')) {
        return `**Understanding Urgency Levels:**

🚨 **EMERGENCY** (Immediate Response)
- Gas leaks, electrical hazards
- Major water main breaks
- Dangerous road conditions
- *Response: Within hours*

🔴 **HIGH** (24-48 hours)
- Street light outages
- Significant potholes
- Blocked drainage causing flooding
- *Response: 1-2 days*

🟡 **MEDIUM** (3-7 days)
- Minor road damage
- Garbage collection missed
- Parking violations
- *Response: 3-7 days*

🟢 **LOW** (1-2 weeks)
- Cosmetic issues
- General maintenance
- Non-urgent improvements
- *Response: 1-2 weeks*

**How to Choose:**
- Ask: "Could this hurt someone?"
- Consider: "Is this getting worse quickly?"
- Think: "Does this affect many people?"

**Remember:** Accurate urgency helps us prioritize effectively!`;
    }
    
    // General greeting or help
    if (message.includes('hello') || message.includes('hi') || message.includes('help') || message.includes('start')) {
        return `Hello! I'm your ReportIt AI Assistant. I'm here to help you navigate city issue reporting and municipal services.

**I can help you with:**
🏙️ **Reporting Issues** - Guide you through the complaint process
📋 **Tracking Complaints** - Check status and get updates  
⏱️ **Response Times** - Explain how long different issues take
📝 **Best Practices** - Tips for effective reporting
🎯 **Urgency Levels** - Help you choose the right priority
❓ **General Questions** - Answer questions about city services

**Popular topics:**
• "How do I report a water leak?"
• "What's the status of my complaint?"
• "How long do repairs usually take?"
• "What information should I include?"

What would you like to know about? Feel free to ask me anything or use the suggested questions above!`;
    }
    
    // Default response
    return `Thank you for your question! I'm here to help with city issue reporting and municipal services.

**I can assist you with:**
- 🏙️ Reporting different types of city issues
- 📊 Understanding the complaint process
- ⏱️ Expected resolution timeframes
- 📋 Tracking your submissions
- 💡 Tips for effective reporting

**Quick actions:**
- Say "help with water leak" for water-related issues
- Ask "how to track complaints" for status updates  
- Type "urgency levels" to understand priorities
- Say "reporting tips" for best practices

**Note:** This is a demo version with dummy API keys. In the full version, I would be powered by advanced AI to provide even more detailed and personalized assistance.

What specific aspect of city issue reporting can I help you with today?`;
}

// Show typing indicator
function showTypingIndicator() {
    isTyping = true;
    updateSendButton();
    
    const typingIndicator = document.getElementById('typingIndicator');
    typingIndicator.classList.add('active');
    
    // Update status
    updateChatStatus('AI is typing...');
}

// Hide typing indicator
function hideTypingIndicator() {
    isTyping = false;
    updateSendButton();
    
    const typingIndicator = document.getElementById('typingIndicator');
    typingIndicator.classList.remove('active');
    
    // Clear status
    updateChatStatus('');
}

// Update chat status
function updateChatStatus(message) {
    const chatStatus = document.getElementById('chatStatus');
    if (chatStatus) {
        chatStatus.textContent = message;
    }
}

// Hide suggestions section
function hideSuggestions() {
    const suggestionsSection = document.getElementById('suggestionsSection');
    if (suggestionsSection) {
        suggestionsSection.style.display = 'none';
    }
}

// Speech recognition setup
function setupSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onstart = function() {
            isRecording = true;
            updateVoiceButton();
            updateChatStatus('Listening... Speak now');
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            const messageInput = document.getElementById('messageInput');
            messageInput.value = transcript;
            updateSendButton();
            autoResizeTextarea.call(messageInput);
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            showNotification('Speech recognition error. Please try again.', 'error');
            stopVoiceInput();
        };
        
        recognition.onend = function() {
            stopVoiceInput();
        };
    } else {
        // Hide voice button if not supported
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.style.display = 'none';
        }
    }
}

// Toggle voice input
function toggleVoiceInput() {
    if (isRecording) {
        stopVoiceInput();
    } else {
        startVoiceInput();
    }
}

// Start voice input
function startVoiceInput() {
    if (recognition) {
        recognition.start();
    }
}

// Stop voice input
function stopVoiceInput() {
    if (recognition) {
        recognition.stop();
    }
    isRecording = false;
    updateVoiceButton();
    updateChatStatus('');
}

// Update voice button appearance
function updateVoiceButton() {
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) {
        if (isRecording) {
            voiceBtn.classList.add('recording');
            voiceBtn.innerHTML = '<i class="fas fa-stop"></i>';
        } else {
            voiceBtn.classList.remove('recording');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        }
    }
}

// Attach file (placeholder)
function attachFile() {
    showNotification('File attachment feature coming soon! For now, you can upload photos when submitting complaints.', 'info');
}

// Show input suggestions
function showInputSuggestions() {
    const messageInput = document.getElementById('messageInput');
    const suggestions = document.getElementById('inputSuggestions');
    const inputValue = messageInput.value.toLowerCase();
    
    if (inputValue.length < 2) {
        hideInputSuggestions();
        return;
    }
    
    const suggestionList = [
        'How do I report a water leak?',
        'What is the status of my complaint?',
        'How long does it take to resolve issues?',
        'What information should I include in my report?',
        'How can I track multiple complaints?',
        'What are the different urgency levels?',
        'How do I contact city officials?',
        'Can I update my complaint after submitting?'
    ];
    
    const matchingSuggestions = suggestionList.filter(suggestion => 
        suggestion.toLowerCase().includes(inputValue)
    );
    
    if (matchingSuggestions.length > 0) {
        suggestions.innerHTML = matchingSuggestions
            .slice(0, 3)
            .map(suggestion => `<div class="suggestion-item" onclick="selectSuggestion('${suggestion}')">${suggestion}</div>`)
            .join('');
        suggestions.classList.add('active');
    } else {
        hideInputSuggestions();
    }
}

// Hide input suggestions
function hideInputSuggestions() {
    setTimeout(() => {
        const suggestions = document.getElementById('inputSuggestions');
        if (suggestions) {
            suggestions.classList.remove('active');
        }
    }, 200);
}

// Select suggestion
function selectSuggestion(suggestion) {
    const messageInput = document.getElementById('messageInput');
    messageInput.value = suggestion;
    messageInput.focus();
    updateSendButton();
    hideInputSuggestions();
}

// Clear chat
function clearChat() {
    if (confirm('Are you sure you want to clear the chat history?')) {
        const chatMessages = document.getElementById('chatMessages');
        
        // Keep only the welcome message
        const welcomeMessage = chatMessages.querySelector('.ai-message');
        chatMessages.innerHTML = '';
        if (welcomeMessage) {
            chatMessages.appendChild(welcomeMessage);
        }
        
        // Reset variables
        chatHistory = [];
        messageCount = 0;
        
        // Show suggestions again
        const suggestionsSection = document.getElementById('suggestionsSection');
        if (suggestionsSection) {
            suggestionsSection.style.display = 'block';
        }
        
        // Clear localStorage
        localStorage.removeItem('chatHistory');
        
        showNotification('Chat cleared successfully!', 'success');
    }
}

// Save chat history
function saveChatHistory() {
    try {
        localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    } catch (error) {
        console.error('Error saving chat history:', error);
    }
}

// Load chat history
function loadChatHistory() {
    try {
        const saved = localStorage.getItem('chatHistory');
        if (saved) {
            chatHistory = JSON.parse(saved);
            
            // Restore messages (skip welcome message)
            chatHistory.forEach(message => {
                if (message.sender !== 'welcome') {
                    addMessageToDOM(message.content, message.sender, message.timestamp);
                }
            });
            
            if (chatHistory.length > 0) {
                hideSuggestions();
            }
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
        chatHistory = [];
    }
}

// Add message to DOM without adding to history
function addMessageToDOM(content, sender, timestamp) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    const time = new Date(timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-${sender === 'user' ? 'user' : 'robot'}"></i>
        </div>
        <div class="message-content">
            <div class="message-bubble">
                ${formatMessageContent(content)}
            </div>
            <div class="message-time">${time}</div>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show notification (reused from other files)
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
        top: '100px',
        right: '20px',
        background: type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8',
        color: 'white',
        padding: '1rem 1.5rem',
        borderRadius: '10px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
        zIndex: '10000',
        transform: 'translateX(400px)',
        transition: 'transform 0.3s ease',
        maxWidth: '350px',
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
window.sendSuggestion = sendSuggestion;
window.clearChat = clearChat;
window.selectSuggestion = selectSuggestion;
window.toggleVoiceInput = toggleVoiceInput;
window.attachFile = attachFile;
