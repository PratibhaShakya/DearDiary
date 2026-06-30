const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGO_URI;

console.log('Testing connection with Native MongoDB Driver...');

if (!uri) {
    console.error('Error: MONGO_URI is not defined in .env');
    process.exit(1);
}

const client = new MongoClient(uri, {
    connectTimeoutMS: 10000,
    serverSelectionTimeoutMS: 10000,
});

async function run() {
    try {
        await client.connect();
        console.log('✅ Native Driver: Connected Successfully!');
        
        // Try to list databases
        const admin = client.db().admin();
        const info = await admin.listDatabases();
        console.log('✅ Databases found:', info.databases.map(db => db.name).join(', '));
        
    } catch (err) {
        console.error('❌ Native Driver: Connection Failed:');
        console.error(err);
        
        if (err.name === 'MongoServerSelectionError') {
            console.log('\n🔍 DIAGNOSIS: Server Selection Error');
            console.log('This often happens if the IP is whitelisted but the SSL handshake fails or if DNS resolution for shards is incorrect.');
        }
    } finally {
        await client.close();
        process.exit(0);
    }
}

run();
