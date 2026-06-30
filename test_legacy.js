const mongoose = require('mongoose');
require('dotenv').config();

// Construct legacy connection string
const legacyUri = 'mongodb://tanuvedshakya04_db_user:zM1h8l5jctx0IO7h@ac-8ao3nq2-shard-00-00.k4qioam.mongodb.net:27017,ac-8ao3nq2-shard-00-01.k4qioam.mongodb.net:27017,ac-8ao3nq2-shard-00-02.k4qioam.mongodb.net:27017/deardiary?ssl=true&replicaSet=atlas-j9pgi4-shard-0&authSource=admin';

console.log('Testing Legacy Connection String...');

mongoose.connect(legacyUri)
    .then(() => {
        console.log('✅ Legacy: Connected Successfully!');
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Legacy: Connection Failed:');
        console.error(err.message);
        process.exit(1);
    });
