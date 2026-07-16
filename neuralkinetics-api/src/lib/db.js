import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas. Called once when the server starts.
 * The connection string lives in .env as MONGO_URI (never in code).
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('⚠️  MONGO_URI not set — auth & history features will not work.');
    return;
  }
  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
  }
}
