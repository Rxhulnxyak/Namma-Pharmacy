import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const testConnection = async () => {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('Error: MONGODB_URI is not defined in .env');
    process.exit(1);
  }

  console.log('Testing MongoDB connection...');
  console.log('URI:', uri.replace(/:([^@]+)@/, ':****@')); // Hide password

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000, // 10 seconds timeout
    });
    console.log('Successfully connected to MongoDB Atlas!');
    
    const collections = await mongoose.connection.db?.listCollections().toArray();
    console.log('Available collections:', collections?.map(c => c.name));
    
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  } catch (error: any) {
    console.error('Connection failed!');
    console.error('Error Name:', error.name);
    console.error('Error Message:', error.message);
    
    if (error.message.includes('IP address') || error.message.includes('not authorized')) {
      console.error('\nPOSSIBLE CAUSE: Your IP address may not be allowlisted in MongoDB Atlas.');
      console.error('Action: Go to MongoDB Atlas > Network Access > Add IP Address (Add Current IP).');
    }
    
    process.exit(1);
  }
};

testConnection();
