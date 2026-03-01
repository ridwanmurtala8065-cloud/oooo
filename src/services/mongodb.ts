import mongoose from 'mongoose';
import { MONGODB_URL } from '../config';

const connectOptions: mongoose.ConnectOptions = {
  autoCreate: true,
  retryReads: true,
  retryWrites: true,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
};

const connectMongodb = () => {
  if (!MONGODB_URL) {
    console.error('✗ MONGODB_URL is not defined in environment variables.');
    process.exit(1);
  }
  console.log('Attempting to connect to MongoDB...');
  return mongoose.connect(MONGODB_URL, connectOptions)
    .then(() => {
      console.log('✓ MongoDB connection successful');
      return mongoose.connection;
    })
    .catch((error: any) => {
      console.error('✗ MongoDB connection failed:', error.message);
      // Attempt to reconnect instead of crashing
      setTimeout(connectMongodb, 5000);
    });
};

export default connectMongodb;
