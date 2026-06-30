const companionMessages = {
    home: ["Hello! I'm here to support you.", "Welcome to your safe space."],
    auth: ["Creating your safe space...", "You're taking an important step."],
    diary: ["How was your day?", "Let it all out, I'm listening.", "You're doing great!"],
    calm: ["Let's find peace together.", "Take a deep breath with me."],
    contact: ["Want to reach out? I'm here!"],
    profile: ["Update your info anytime!", "Your profile, your way."]
};

let chatHistory = [];

// INJECT COMPANION HTML IF MISSING
function injectCompanionHTML() {
    if (document.getElementById('companion')) return;

    const companionHTML = `
    <div id="companion">
        <div class="chat-window" id="chatWindow">
            <div class="chat-header">
                <h3>Companion Chat</h3>
                <button class="close-chat" onclick="toggleChatWindow()">×</button>
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="message ai-message">Hello! I'm your companion. How can I help you today?</div>
            </div>
            <div class="chat-input-area">
                <input type="text" id="chatInput" placeholder="Write a message..." onkeypress="handleChatKeyPress(event)">
                <button onclick="sendChatMessage()">Send</button>
            </div>
        </div>

        <div class="speech-bubble" id="speechBubble">
            <button class="close-bubble" onclick="closeSpeechBubble()">×</button>
            <p id="companionMessage"></p>
        </div>

        <svg class="companion-character" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"
            onclick="handleCompanionClick()">
            <ellipse cx="100" cy="130" rx="55" ry="65" fill="#D4A373" />
            <circle cx="100" cy="75" r="45" fill="#E8C4A0" />
            <path d="M 65 40 L 55 10 L 80 45 Z" fill="#D4A373" />
            <path d="M 65 40 L 60 20 L 75 42 Z" fill="#F5D7B8" />
            <path d="M 135 40 L 145 10 L 120 45 Z" fill="#D4A373" />
            <path d="M 135 40 L 140 20 L 125 42 Z" fill="#F5D7B8" />
            <ellipse cx="85" cy="70" rx="8" ry="12" fill="#3E2723" />
            <ellipse cx="87" cy="67" rx="3" ry="4" fill="white" />
            <ellipse cx="115" cy="70" rx="8" ry="12" fill="#3E2723" />
            <ellipse cx="117" cy="67" rx="3" ry="4" fill="white" />
            <path d="M 100 85 L 95 90 L 100 92 L 105 90 Z" fill="#C97B63" />
            <path d="M 100 92 Q 95 95 90 93" stroke="#3E2723" stroke-width="2" fill="none" />
            <path d="M 100 92 Q 105 95 110 93" stroke="#3E2723" stroke-width="2" fill="none" />
            <line x1="50" y1="75" x2="75" y2="73" stroke="#3E2723" stroke-width="1.5" />
            <line x1="50" y1="80" x2="75" y2="80" stroke="#3E2723" stroke-width="1.5" />
            <line x1="50" y1="85" x2="75" y2="87" stroke="#3E2723" stroke-width="1.5" />
            <line x1="150" y1="75" x2="125" y2="73" stroke="#3E2723" stroke-width="1.5" />
            <line x1="150" y1="80" x2="125" y2="80" stroke="#3E2723" stroke-width="1.5" />
            <line x1="150" y1="85" x2="125" y2="87" stroke="#3E2723" stroke-width="1.5" />
            <circle cx="75" cy="82" r="6" fill="#F5D7B8" opacity="0.6" />
            <circle cx="125" cy="82" r="6" fill="#F5D7B8" opacity="0.6" />
            <ellipse cx="100" cy="145" rx="35" ry="45" fill="#F5E5D3" />
            <ellipse cx="75" cy="175" rx="12" ry="20" fill="#D4A373" />
            <ellipse cx="75" cy="185" rx="10" ry="8" fill="#E8C4A0" />
            <ellipse cx="125" cy="175" rx="12" ry="20" fill="#D4A373" />
            <ellipse cx="125" cy="185" rx="10" ry="8" fill="#E8C4A0" />
            <path d="M 145 130 Q 170 120 175 95 Q 178 85 172 82" stroke="#D4A373" stroke-width="18" fill="none"
                stroke-linecap="round" />
            <path d="M 100 140 L 95 145 Q 90 150 95 155 Q 100 160 100 160 Q 100 160 105 155 Q 110 150 105 145 Z"
                fill="#E07A7A" opacity="0.7" />
        </svg>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', companionHTML);
}

// COMPANION LOGIC
function handleCompanionClick() {
    toggleChatWindow();
}

function showCompanionWalkIn() {
    if (appState.companionShown) return;
    injectCompanionHTML();
    const companion = document.getElementById('companion');
    if (!companion) return;
    companion.classList.add('walking-in');
    setTimeout(() => {
        companion.classList.remove('walking-in');
        appState.companionShown = true;
        setTimeout(() => showCompanionMessage(appState.currentPage), 500);
    }, 2000);
}

function showCompanionMessage(page) {
    const messages = companionMessages[page] || companionMessages.home;
    const msg = messages[Math.floor(Math.random() * messages.length)];
    const messageEl = document.getElementById('companionMessage');
    const bubbleEl = document.getElementById('speechBubble');
    const chatWindow = document.getElementById('chatWindow');
    
    // Don't show speech bubble if chat window is open
    if (chatWindow && chatWindow.classList.contains('show')) return;
    
    if (!messageEl || !bubbleEl) return;
    messageEl.textContent = msg;
    bubbleEl.classList.add('show');
    setTimeout(() => closeSpeechBubble(), 5000);
}

function toggleSpeechBubble() {
    const bubble = document.getElementById('speechBubble');
    if (!bubble) return;
    bubble.classList.contains('show') ? closeSpeechBubble() : showCompanionMessage(appState.currentPage);
}

function closeSpeechBubble() {
    const bubble = document.getElementById('speechBubble');
    if (!bubble) return;
    bubble.classList.remove('show');
}

// CHAT WINDOW LOGIC
function toggleChatWindow() {
    const chatWindow = document.getElementById('chatWindow');
    if (!chatWindow) return;
    
    const isShowing = chatWindow.classList.contains('show');
    if (isShowing) {
        chatWindow.classList.remove('show');
    } else {
        closeSpeechBubble();
        chatWindow.classList.add('show');
        document.getElementById('chatInput').focus();
    }
}

function handleChatKeyPress(e) {
    if (e.key === 'Enter') {
        sendChatMessage();
    }
}

async function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    appendMessage('user', message);
    input.value = '';
    
    // Add to local history for API call
    chatHistory.push({ role: 'user', content: message });
    
    // Typing indicator
    const typingId = 'typing-' + Date.now();
    appendMessage('ai', '...', typingId);

    try {
        const result = await api.chat(chatHistory);
        removeMessage(typingId);
        
        if (result.ok) {
            const reply = result.data.reply;
            appendMessage('ai', reply);
            chatHistory.push({ role: 'ai', content: reply });
        } else {
            appendMessage('ai', "I'm having trouble connecting right now. Try again later?");
        }
    } catch (err) {
        removeMessage(typingId);
        appendMessage('ai', "I'm having trouble thinking right now. Please try again.");
    }
}

function appendMessage(role, content, id = null) {
    const messageContainer = document.getElementById('chatMessages');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role === 'user' ? 'user-message' : 'ai-message'}`;
    if (id) msgDiv.id = id;
    msgDiv.textContent = content;
    messageContainer.appendChild(msgDiv);
    messageContainer.scrollTop = messageContainer.scrollHeight;
}

function removeMessage(id) {
    const msg = document.getElementById(id);
    if (msg) msg.remove();
}

function nodCompanion() {
    const companion = document.getElementById('companion');
    if (!companion) return;
    companion.classList.add('nodding');
    setTimeout(() => companion.classList.remove('nodding'), 500);
}

// Initialize on load
window.addEventListener('load', () => {
    injectCompanionHTML();
    if (!appState.companionShown && appState.currentPage !== 'auth') {
        setTimeout(showCompanionWalkIn, 1000);
    }
});

window.showCompanionWalkIn = showCompanionWalkIn;
window.showCompanionMessage = showCompanionMessage;
window.toggleSpeechBubble = toggleSpeechBubble;
window.closeSpeechBubble = closeSpeechBubble;
window.nodCompanion = nodCompanion;
window.toggleChatWindow = toggleChatWindow;
window.sendChatMessage = sendChatMessage;
window.handleChatKeyPress = handleChatKeyPress;
window.handleCompanionClick = handleCompanionClick;
