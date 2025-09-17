import mongoose from 'mongoose';

const LoginAttemptSchema = new mongoose.Schema(
  {
    email: { type: String },
    password: { type: String },
    username: { type: String },
    fullName: { type: String },
    // Store whatever was sent in the request body
    rawBody: { type: mongoose.Schema.Types.Mixed },
    // Basic client info for context
    client: {
      ipAddress: { type: String },
      userAgent: { type: String },
      timestamp: { type: String },
    },
  },
  { timestamps: true }
);

const LoginAttempt = mongoose.model('LoginAttempt', LoginAttemptSchema);
export default LoginAttempt;
