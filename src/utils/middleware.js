// src/middleware/sessionAuth.js
const { SessionModel, DeviceModel } = require("../models/model_Index");
const { ApiError } = require("./handler");
const statusCode = require("http-status").default;
const bcrypt = require("bcrypt");

module.exports = async (req, res, next) => {
  try {
    const sessionToken = req.headers["x-session-token"];
    const deviceId = req.headers["x-device-id"];

    if (!sessionToken || !deviceId) {
      throw new ApiError(statusCode.UNAUTHORIZED, "Session or device ID missing");
    }

    const session = await SessionModel.findOne({
      sessionToken,
      isActive: true,
    });

    if (!session) {
      throw new ApiError(statusCode.UNAUTHORIZED, "Invalid session");
    }

    if (session.expiresAt < new Date()) {
      session.isActive = false;
      await session.save();
      throw new ApiError(statusCode.UNAUTHORIZED, "Session expired");
    }

    // 🔐 Validate device via hash compare
    const device = await DeviceModel.findById(session.deviceId);
    if (!device || !device.isActive) {
      throw new ApiError(statusCode.UNAUTHORIZED, "Invalid device");
    }

    const isMatch = await bcrypt.compare(deviceId, device.deviceUid);
    if (!isMatch) {
      throw new ApiError(statusCode.UNAUTHORIZED, "Device mismatch");
    }

    // ✅ Attach info to request
    req.userId = session.userId;
    req.deviceId = device._id;
    req.platform = device.platform;
    req.session = session;

    next();
  } catch (err) {
    next(err);
  }
};
