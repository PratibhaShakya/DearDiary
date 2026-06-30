const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGO_URI;

console.log('Testing with tlsAllowInvalidCertificates: true...');

mongoose.connect(uri, {
    tls: true,
    tlsAllowInvalidCertificates: true
})
    .then(() => {
        console.log('✅ Insecure TLS: Connected Successfully!');
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Insecure TLS: Connection Failed:');
        console.error(err.message);
        process.exit(1);
    });
