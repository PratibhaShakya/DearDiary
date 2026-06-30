const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

// Helper to initialize AI
const initAI = () => {
    if (!genAI && process.env.GEMINI_API_KEY) {
        try {
            genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            console.log("✨ Gemini AI Initialized Successfully");
        } catch (err) {
            console.error("❌ AI Initialization Error:", err);
        }
    }
    return genAI;
};

// @route   POST /api/ai/chat
// @desc    Chat with the companion
// @access  Public
router.post('/chat', async (req, res) => {
    try {
        const { messages } = req.body; 
        console.log(`💬 Chat request received. Messages: ${messages?.length || 0}`);
        
        const aiInstance = initAI();
        if (!aiInstance) {
            console.warn("⚠️ AI instance not available. Missing GEMINI_API_KEY?");
            return res.status(503).json({ reply: "I'm sorry, my AI senses are offline right now. Need an API key!"});
        }
        
        const model = aiInstance.getGenerativeModel({ 
            model: 'gemini-flash-latest',
            systemInstruction: {
                parts: [{ text: "You are a gentle, empathetic, and calming companion cat for the DearDiary journaling app. Your goal is to listen and provide emotional support. You are an AI companion. Keep responses VERY SHORT and CONCISE (usually 1-2 sentences). Maintain a sweet, warm, and deeply supportive tone, but never write long paragraphs." }]
            }
        });
        
        if (!messages || messages.length === 0) {
             return res.status(400).json({ error: "No messages provided" });
        }

        // Prepare history for Gemini Format
        const history = messages.slice(0, -1).map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{text: msg.content}],
        }));
        
        const lastMessage = messages[messages.length - 1];
        
        console.log("📨 Sending to Gemini...");
        const chat = model.startChat({ history: history });
        const result = await chat.sendMessage(lastMessage.content);
        const response = await result.response;
        const responseText = response.text();
        
        console.log("📩 Received from Gemini:", responseText.substring(0, 50) + "...");
        res.json({ reply: responseText });
    } catch (err) {
        console.error("❌ CRITICAL AI ERROR:");
        console.error("Message:", err.message);
        console.error("Stack:", err.stack);
        
        // Check for specific Gemini errors (like safety filters or invalid keys)
        if (err.message?.includes("API key")) {
            return res.status(500).json({ error: "Invalid API Key. Please check your .env file." });
        }
        
        res.status(500).json({ error: `AI Error: ${err.message || 'Unknown error'}` });
    }
});

// Helper for classifying emotion tags from an entry
const getEmotionTags = async (content) => {
    try {
        const aiInstance = initAI();
        if (!aiInstance || !content) return [];
        const model = aiInstance.getGenerativeModel({ model: 'gemini-flash-latest' });
        const prompt = `Read the following diary entry and identify 3 to 5 core emotions or themes (e.g., Joy, Anxiety, Hope, Frustration, Calm, Reflection, Sadness, Anger, Gratitude, Resilience, Peace). Respond ONLY with a comma-separated list of tags, nothing else (e.g., "Joy, Relief, Peace" or "Anxiety, Reflection, Frustration, Hope").\n\nEntry: "${content}"`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let tagsText = response.text().trim();
        // Remove quotes if the model adds them
        tagsText = tagsText.replace(/['"]/g, '');
        const tags = tagsText.split(',').map(tag => tag.trim().replace(/[^a-zA-Z\s]/g, '')).filter(tag => tag.length > 0 && tag.length < 20);
        return tags.slice(0, 3);
    } catch(err) {
        console.error("AI Classification Error:", err);
        return []; // fail gracefully without throwing error to save process
    }
}

module.exports = { router, getEmotionTags };
