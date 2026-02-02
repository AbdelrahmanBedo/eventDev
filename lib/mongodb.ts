import mongoose from 'mongoose';

// Enable Mongoose debugging for more verbose logs
mongoose.set('debug', true);

// HARDCODED a non-SRV connection string with the final set of credentials.
const MONGODB_URI = "mongodb://Devevent:devevent321@ac-j21qwsb-shard-00-00.1zvt8qh.mongodb.net:27017,ac-j21qwsb-shard-00-01.1zvt8qh.mongodb.net:27017,ac-j21qwsb-shard-00-02.1zvt8qh.mongodb.net:27017/devevents?ssl=true&replicaSet=atlas-e2w53j-shard-0&authSource=admin&retryWrites=true&w=majority";

/**
 * Establishes a connection to MongoDB using Mongoose.
 * This version temporarily removes caching for debugging purposes.
 * @returns Promise resolving to the Mongoose instance
 */
async function connectDB(): Promise<typeof mongoose> {
  console.log('Attempting a fresh connection to MongoDB (debugging mode)...');

  if (!MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is not defined. Please ensure it is set.'
    );
  }

  const options = {
    bufferCommands: false, // Disable Mongoose buffering
  };

  try {
    const connection = await mongoose.connect(MONGODB_URI, options);
    console.log('MongoDB connection established successfully.');
    return connection;
  } catch (error) {
    console.error('MongoDB connection failed during fresh attempt:', error);
    throw error;
  }
}

export default connectDB;
