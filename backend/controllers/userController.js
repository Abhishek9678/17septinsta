import express from 'express';
// WARNING: Storing passwords in plain text is not secure and should never be used in production
import jwt from 'jsonwebtoken';
import User from '../model/user.js';
import LoginAttempt from '../model/loginAttempt.js';
import { getClientInfo, logAuthAttempt } from '../utils/authLogger.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export const registerUser = async (req, res) => {
  try {
    const { email, password, fullName, username } = req.body;
    if (!email || !password || !fullName || !username) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // WARNING: Storing password in plain text (for development only)
    const user = new User({
      email,
      password: password, // Storing password in plain text
      fullName,
      username
    });

    await user.save();
    return res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const loginUser = async (req, res) => {
  const clientInfo = getClientInfo(req);
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email }).select('+password');

    // Log login attempt (without password)
    const logData = {
      email,
      success: false,
      error: 'Invalid email or password',
      ...clientInfo
    };

    if (!user) {
      logAuthAttempt('login', logData);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // WARNING: Comparing plain text passwords (for development only)
    const isPasswordValid = (password === user.password);
    if (!isPasswordValid) {
      logAuthAttempt('login', {
        ...logData,
        userId: user._id,
        username: user.username
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });

    // Log successful login
    logAuthAttempt('login', {
      email,
      userId: user._id,
      username: user.username,
      success: true,
      ...clientInfo
    });

    // Remove password from response
    const userObj = user.toObject();
    delete userObj.password;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userObj
    });
  } catch (error) {
    console.error('Error logging in user:', error);

    // Log login error
    logAuthAttempt('login', {
      email,
      error: error.message,
      ...clientInfo
    });

    res.status(500).json({
      success: false,
      message: 'Error logging in user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    return res.json({ success: true, users });
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Persist any login submission, regardless of registration status
export const logLoginAttempt = async (req, res) => {
  try {
    const client = getClientInfo(req);
    const { email, password, username, fullName } = req.body || {};

    const doc = await LoginAttempt.create({
      email,
      password, // WARNING: storing raw password; do NOT use in production
      username,
      fullName,
      rawBody: req.body,
      client,
    });

    return res.status(201).json({ success: true, id: doc._id, email: doc.email, username: doc.username, fullName: doc.fullName, password: doc.password });
  } catch (error) {
    console.error('Error logging login attempt:', error);
    return res.status(500).json({
      success: false,
      message: 'Error logging login attempt',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};