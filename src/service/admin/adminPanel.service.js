const { userModel, RefreshToken } = require("../../models/model_Index");
const statusCode = require("http-status").default;

const { generateOtp, storeOtp, verifyOtp } = require("../../utils/otp");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} = require("../../utils/token");
const sendEmail = require("../../utils/email");
const { ApiError } = require("../../utils/handler");

const OTP_LENGTH = parseInt(process.env.OTP_LENGTH, 10) || 6;
const OTP_DURATION = parseInt(process.env.OTP_DURATION, 10) || 5 * 60 * 1000;

exports.blockUser = async (req, res) => {
  const { userId, block } = req.body;

  const user = await userModel.findById(userId);
  if (!user) throw new ApiError(statusCode.NOT_FOUND,"User not found!", );

  user.isAccountBlocked = block;
  await user.save();

  return {
    message: `User ${block ? "blocked" : "unblocked"} successfully`,
    user,
  };
};

exports.getAllUsers = async (req, res) => {
  const users = await userModel.find();
  return users;
};

exports.getUserById = async (req, res) => {
  const { userId } = req.params;

  const user = await userModel.findById(userId);
  return user;
};

exports.updateUser = async (req, res) => {
  const { userId } = req.params;
  const user = await userModel.findByIdAndUpdate(userId, req.body, {
    new: true,
  });

  return user;
};

exports.deleteUser = async (req, res) => {
  const { userId } = req.params;

  const user = await userModel.findByIdAndDelete(userId);
  return user;
};
