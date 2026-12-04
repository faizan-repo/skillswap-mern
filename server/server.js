const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const skillRoutes = require('./routes/skillRoutes');
const requestRoutes = require('./routes/requestRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { apiLimiter } = require('./middleware/rateLimitMiddleware');

dotenv.config();

const app = express();

// Trust reverse proxies (Vercel / Render) so secure cookies work in production
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Configure CORS for frontend communication with HTTP-only cookie credentials
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());

// General rate limiter across all API endpoints
app.use('/api', apiLimiter);

// Ensure MongoDB Atlas connection is ready (works both locally and in serverless)
const ensureDb = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }
    return next();
  } catch (error) {
    return res.status(503).json({
      success: false,
      message:
        process.env.NODE_ENV === 'production'
          ? 'Database connection unavailable.'
          : error.message,
    });
  }
};

// Root welcome endpoint so visiting the base API URL returns 200 OK
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SkillSwap REST API is running',
    healthCheck: '/api/health',
  });
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }
  } catch {
    // Report current connection state even if DB is disconnected
  }

  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.status(200).json({
    success: true,
    message: 'SkillSwap API server is running',
    environment: process.env.NODE_ENV || 'development',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
  });
});

// Core REST API routes
app.use('/api/auth', ensureDb, authRoutes);
app.use('/api/skills', ensureDb, skillRoutes);
app.use('/api/requests', ensureDb, requestRoutes);

// Centralized 404 and error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB().catch((error) => {
    console.error(`Database connection warning: ${error.message}`);
  });

  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}

module.exports = app;
