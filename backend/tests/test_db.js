require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');

const testConnection = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/library';
  console.log(`Connecting to: ${uri}...`);
  try {
    await mongoose.connect(uri);
    console.log('SUCCESS: Database connected successfully!');
    
    // Check collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`Existing collections: ${collections.map(c => c.name).join(', ') || 'none'}`);
    
    await mongoose.disconnect();
    console.log('Disconnected.');
    process.exit(0);
  } catch (error) {
    console.error('ERROR: Database connection failed!');
    console.error(error.message);
    process.exit(1);
  }
};

testConnection();
