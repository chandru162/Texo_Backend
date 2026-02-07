// ✅ Load .env only once here
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables once
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// Export all env vars for reusability
module.exports = {
  PORT: process.env.PORT,

  JWT_ACCESS_KEY: process.env.JWT_ACCESS_KEY,

  JWT_REFRESH_KEY: process.env.JWT_REFRESH_KEY,

  MONGODB_URI: process.env.MONGODB_URI,

  GMAIL_CLIENT_ID: process.env.GMAIL_CLIENT_ID,

  GMAIL_CLIENT_SECRET: process.env.GMAIL_CLIENT_SECRET,

  OTP_EXPIRY: process.env.OTP_EXPIRY,

  OTP_LENGTH: process.env.OTP_LENGTH,

  NODE_ENV: process.env.NODE_ENV,

  OTP_CHARSET: process.env.OTP_CHARSET,

  ACCESS_TOKEN_EXPIRES_IN: process.env.ACCESS_TOKEN_EXPIRES_IN,

  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN,
};
