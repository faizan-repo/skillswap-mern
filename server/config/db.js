const mongoose = require('mongoose');

/**
 * Connects the Express application to MongoDB Atlas using Mongoose.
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

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
