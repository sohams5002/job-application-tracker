import mongoose from 'mongoose';

/**
 * Connect to MongoDB. The URI comes from the environment so the same code
 * works against a local server, a Docker container or an Atlas cluster.
 */
export async function connectDB(uri, options = {}) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    ...options,
  });
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
