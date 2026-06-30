const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGO_URI;

console.log('Testing MongoDB connection...');

if (!uri) {
    console.error('Error: MONGO_URI is not defined in .env');
    process.exit(1);
}

mongoose.connect(uri)
    .then(() => {
        console.log('✅ MongoDB Connected Successfully!');
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ MongoDB Connection Failed:', err.message);
        if (uri.includes('mongodb+srv')) {
            console.log('\n👉 Check your Atlas IP Whitelist (Network Access).');
            console.log('👉 For "any machine access", add 0.0.0.0/0 to your Atlas whitelist.');
        }
        process.exit(1);
    });
