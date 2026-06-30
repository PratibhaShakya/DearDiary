require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error("❌ No GEMINI_API_KEY found in .env");
      return;
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    console.log("🔍 Fetching available models for your API key...");
    
    // Attempt to list models (Note: This might not be available in all SDK versions/regions)
    // We'll try to just check the versions first
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    
    if (data.error) {
      console.error("❌ API Error:", data.error.message);
      return;
    }

    console.log("\n✅ Available Models:");
    if (data.models) {
        data.models.forEach(m => {
            console.log(`- ${m.name} (Supports: ${m.supportedGenerationMethods.join(', ')})`);
        });
    } else {
        console.log("No models listed in response.");
        console.log("Full Response:", JSON.stringify(data, null, 2));
    }

  } catch (error) {
    console.error("❌ Debug Script Error:", error.message);
  }
}

listModels();
