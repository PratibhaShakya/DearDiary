const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGO_URI;

console.log('Testing MongoDB Atlas connection...');

if (!uri) {
    console.error('Error: MONGO_URI is not defined in .env');
    process.exit(1);
}

// Minimal options for Atlas (Mongoose 6+ handles defaults)
mongoose.connect(uri)
    .then(() => {
        console.log('✅ MongoDB Atlas Connected Successfully!');
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ MongoDB Atlas Connection Failed:');
        console.error(err.message);
        if (err.message.includes('ReplicaSetNoPrimary') || err.message.includes('ETIMEDOUT')) {
            console.log('\n👉 POSSIBLE CAUSE: Your current IP address might not be whitelisted in MongoDB Atlas.');
            console.log('👉 ACTION: Go to MongoDB Atlas > Network Access and add "0.0.0.0/0" (for testing) or your current IP.');
        }
        process.exit(1);
    });
