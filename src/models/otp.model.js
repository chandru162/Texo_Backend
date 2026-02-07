// models/Otp.js
const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  email: String,
  otp: String,
  payload: Object, // signup data temporarily store pannuvom
  expiresAt: Date
});

module.exports = mongoose.model("otp", otpSchema);
