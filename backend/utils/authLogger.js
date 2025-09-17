import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../../logs');

/**
 * Get the path for a log file based on type and date
 * @param {string} type - The type of log (e.g., 'login', 'register')
 * @returns {string} Path to the log file
 */
function getLogFilePath(type) {
  const date = new Date().toISOString().split('T')[0];
  return path.join(logsDir, `${type}-${date}.log`);
}

/**
 * Extracts client information from the request
 * @param {Object} req - Express request object
 * @returns {Object} Client information including IP and user agent
 */
export function getClientInfo(req) {
  if (!req) {
    return {
      ipAddress: 'unknown',
      userAgent: 'unknown',
      timestamp: new Date().toISOString()
    };
  }

  return {
    ipAddress: req.ip ||
      (req.headers && (req.headers['x-forwarded-for'] ||
        (req.socket && req.socket.remoteAddress))) ||
      'unknown',
    userAgent: (req.headers && req.headers['user-agent']) || 'unknown',
    timestamp: new Date().toISOString()
  };
}

/**
 * Logs an authentication attempt
 * @param {string} type - Type of authentication attempt ('login' or 'register')
 * @param {Object} data - Additional data to log
 * @returns {Promise<Object>} The logged entry
 */
export async function logAuthAttempt(type, data = {}) {
  if (!type || typeof type !== 'string') {
    console.error('Invalid log type:', type);
    return null;
  }

  const logEntry = {
    type,
    ...data,
    timestamp: new Date().toISOString()
  };

  try {
    // Ensure logs directory exists
    await fs.mkdir(logsDir, { recursive: true });

    const logFile = getLogFilePath(type);
    await fs.appendFile(logFile, JSON.stringify(logEntry) + '\n', 'utf8');

    // Log to console in development
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${type.toUpperCase()}]`, logEntry);
    }

    return logEntry;
  } catch (error) {
    console.error('Error writing to log file:', error);
    // Fallback to console if file writing fails
    console.error('Failed log entry:', logEntry);
    return logEntry;
  }
}