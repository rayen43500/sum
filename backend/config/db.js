import mongoose from 'mongoose';

let isConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/aquatwin');
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
    return true;
  } catch (error) {
    console.error(`[Database] MongoDB connection failed: ${error.message}`);
    console.log('[Database] Fallback: AquaTwin will run using local JSON file-based database services.');
    isConnected = false;
    return false;
  }
};

export { connectDB, isConnected };
