import mongoose from 'mongoose';
import './env.js';

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Set it in server/.env.');
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
  } catch {
    throw new Error(
      'Could not connect to MongoDB. Check MONGODB_URI and make sure MongoDB is reachable.',
    );
  }
}
