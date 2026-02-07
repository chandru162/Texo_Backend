const crypto = require("crypto");
const env = require("../utils/config");

let otpStore = {};

// Generate OTP
function generateOtp() {
  length = parseInt(env.OTP_LENGTH || 6);
  const charset = env.OTP_CHARSET || "0123456789";
  const bytes = crypto.randomBytes(length);
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += charset[bytes[i] % charset.length];
  }
  return otp;
}

// Store OTP
const storeOtp = (email, otp, duration) => {
  duration = parseInt(duration);
  otpStore[email] = otp;

  // Expire OTP after specified duration
  setTimeout(() => {
    delete otpStore[email];
  }, duration);
};

// Verify OTP
const verifyOtp = (email, otp) => {
  const isValid = otpStore[email] === otp;

  if (isValid) delete otpStore[email];
  return isValid;
};

module.exports = { generateOtp, storeOtp, verifyOtp };
