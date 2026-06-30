require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Debug: Check if .env loaded
if (!process.env.GEMINI_API_KEY) {
    console.warn("⚠️  WARNING: GEMINI_API_KEY not found in .env file.");
} else {
    console.log("✅ GEMINI_API_KEY found and loaded.");
}

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection
const connectDB = async () => {
    try {
        const connString = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/deardiary';
        
        // Options: Mongoose 6+ handles TLS automatically for Atlas.
        // We only use options if we need to override defaults.
        const options = {}; 
        
        await mongoose.connect(connString, options);
        console.log(`✅ MongoDB Connected Successfully: ${connString.includes('mongodb+srv') ? 'Atlas Cloud' : 'Local'}`);
    } catch (err) {
        console.error('❌ MongoDB Connection Error:', err.message);
        
        if (process.env.MONGO_URI && process.env.MONGO_URI.includes('mongodb+srv')) {
            console.log('\n⚠️  ATLAS CONNECTION FAILED:');
            console.log('1. IP WHITELIST: Ensure your current IP is added to "Network Access" in Atlas.');
            console.log('   👉 Tip: Use "0.0.0.0/0" for access from anywhere (not recommended for production).');
            console.log('2. CREDENTIALS: Check if the username/password in your .env MONGO_URI is correct.');
            console.log('3. CLUSTER STATE: Ensure your cluster is not paused.\n');
        } else {
            console.log('\n⚠️  LOCAL CONNECTION FAILED:');
            console.log('1. Ensure MongoDB (mongod) is running locally.');
            console.log('2. Check if the connection string is correct.\n');
        }
        // Exit process if connection fails in production, but here we might want to keep it running for static files
        // process.exit(1);
    }
};
connectDB();

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/entries', require('./routes/entries'));
app.use('/api/ai', require('./routes/ai').router);
app.use('/api/diaries', require('./routes/diaries'));

// Fallback: If no other route matched and it's not an API call, serve index.html
app.use((req, res) => {
    if (!req.url.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } else {
        res.status(404).json({ msg: 'API route not found' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📂 Serving static files from: ${path.join(__dirname, 'public')}`);
});
