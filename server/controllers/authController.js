const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { parseCookies } = require('../middleware/authMiddleware');

const ACCESS_TOKEN_EXPIRY = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_TOKEN_EXPIRY = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

const getAccessSecret = () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_long_random_secret') {
    throw new Error('JWT_SECRET must be configured securely in server/.env');
  }
  return process.env.JWT_SECRET;
};

const getRefreshSecret = () => {
  const secret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
  if (!secret || secret === 'your_long_random_secret') {
    throw new Error('JWT_REFRESH_SECRET must be configured securely in server/.env');
  }
  return secret;
};

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, getAccessSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });

const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId, type: 'refresh' }, getRefreshSecret(), {
    expiresIn: REFRESH_TOKEN_EXPIRY,
  });

const getCookieOptions = (maxAgeMs) => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: maxAgeMs,
  };
};

const sendAuthResponse = async (res, user, statusCode, message) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  res.cookie('skillswap_token', accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie(
    'skillswap_refresh_token',
    refreshToken,
    getCookieOptions(7 * 24 * 60 * 60 * 1000)
  );

  res.status(statusCode).json({
    success: true,
    message,
    token: accessToken,
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      createdAt: user.createdAt,
    },
  });
};

// @desc    Register a new student account
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email is already registered.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      bio: bio ? bio.trim() : '',
    });

    await sendAuthResponse(res, user, 201, 'Registration successful! Welcome to SkillSwap.');
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user and issue Access + Refresh JWTs
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    await sendAuthResponse(res, user, 200, 'Logged in successfully.');
  } catch (error) {
    next(error);
  }
};

// @desc    Rotate refresh token and issue a fresh access token
// @route   POST /api/auth/refresh
// @access  Public (Requires valid Refresh Token)
const refreshAccessToken = async (req, res, next) => {
  try {
    const cookies = parseCookies(req.headers.cookie || '');
    const incomingRefreshToken =
      req.body?.refreshToken ||
      req.headers['x-refresh-token'] ||
      cookies.skillswap_refresh_token ||
      null;

    if (!incomingRefreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token missing. Please log in again.',
      });
    }

    const decoded = jwt.verify(incomingRefreshToken, getRefreshSecret());
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token type.',
      });
    }

    const user = await User.findById(decoded.id).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      return res.status(401).json({
        success: false,
        message: 'Session revoked. Please log in again.',
      });
    }

    if (hashToken(incomingRefreshToken) !== user.refreshTokenHash) {
      // Clear stored token hash if an old/reused token is presented
      user.refreshTokenHash = null;
      await user.save({ validateBeforeSave: false });
      return res.status(401).json({
        success: false,
        message: 'Refresh token is no longer valid. Please log in again.',
      });
    }

    await sendAuthResponse(res, user, 200, 'Session refreshed successfully.');
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Refresh token expired or invalid. Please log in again.',
      });
    }
    next(error);
  }
};

// @desc    Revoke refresh token in DB and clear HTTP-only auth cookies
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = async (req, res, next) => {
  try {
    const cookies = parseCookies(req.headers.cookie || '');
    const incomingRefreshToken =
      req.body?.refreshToken ||
      req.headers['x-refresh-token'] ||
      cookies.skillswap_refresh_token ||
      null;

    if (incomingRefreshToken) {
      try {
        const decoded = jwt.verify(incomingRefreshToken, getRefreshSecret());
        await User.findByIdAndUpdate(decoded.id, { refreshTokenHash: null });
      } catch {
        // Ignore expired/invalid refresh token during logout cleanup
      }
    }

    const isProd = process.env.NODE_ENV === 'production';
    const clearOpts = {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
    };

    res.clearCookie('skillswap_token', clearOpts);
    res.clearCookie('skillswap_refresh_token', clearOpts);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated student profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
};

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getMe,
};
