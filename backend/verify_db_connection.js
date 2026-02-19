const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const verifyConnection = async () => {
    try {
        console.log('Attempting to connect to MongoDB...');
        console.log(`URI: ${process.env.MONGO_URI}`);

        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`\nSUCCESS: MongoDB Connected: ${conn.connection.host}`);
        console.log(`Database Name: ${conn.connection.name}`);

        // Count collections to prove we can read
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log(`\nAvailable Collections: (${collections.length})`);
        collections.forEach(c => console.log(` - ${c.name}`));

        process.exit();
    } catch (error) {
        console.error(`\nFAILURE: Could not connect to MongoDB`);
        console.error(error.message);
        process.exit(1);
    }
};

verifyConnection();
