const mongoose = require('mongoose');

let cachedConnectionPromise = null;

/**
 * Connects the Express application to MongoDB Atlas using Mongoose.
 * Reuses an existing connection promise across serverless invocations.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (
    !mongoUri ||
    mongoUri === 'your_mongodb_atlas_connection_string' ||
    mongoUri.includes('YOUR_DB_PASSWORD') ||
    mongoUri.includes('<db_password>')
  ) {
    throw new Error(
      'Please replace YOUR_DB_PASSWORD in server/.env with your MongoDB Atlas database password'
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose.connect(mongoUri).then((conn) => {
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    }).catch((err) => {
      cachedConnectionPromise = null;
      throw err;
    });
  }

  return cachedConnectionPromise;
};

module.exports = connectDB;
