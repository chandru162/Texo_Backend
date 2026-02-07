const statusCode = require("http-status").default;
const crypto = require("crypto");
const {
  userModel,
  OTPModel,
  DeviceModel,
  SessionModel,
} = require("../../models/model_Index");

const { ApiError } = require("../../utils/handler");
const sendEmail = require("../../utils/email");
const { generateOtp } = require("../../utils/otp");
const bcrypt = require("bcrypt");

const OTP_EXPIRY = 1 * 60 * 1000;
const SESSION_EXPIRY = 30 * 24 * 60 * 60 * 1000;
// const SESSION_EXPIRY = 1 * 60 * 1000;

/* -----------------------------------------------------
   🔑 HELPER : DEVICE HASH (DETERMINISTIC)
----------------------------------------------------- */
const hashDeviceId = (deviceId) =>
  crypto.createHash("sha256").update(String(deviceId)).digest("hex");

/* -----------------------------------------------------
   REGISTER → SEND OTP ONLY
----------------------------------------------------- */
exports.register = async (req, res) => {
  const { name, email, mobile } = req.body;

  if (!name || !email || !mobile) {
    throw new ApiError(statusCode.BAD_REQUEST, "name, email, mobile required");
  }

  if (!email.includes("@") || !email.includes(".")) {
    throw new ApiError(statusCode.BAD_REQUEST, "Invalid email");
  }

  const existingUser = await userModel.findOne({
    $or: [{ email }, { mobile }],
  });

  if (existingUser) {
    throw new ApiError(statusCode.CONFLICT, "User already exists");
  }

  const otp = generateOtp();

  await OTPModel.deleteMany({ email });

  await OTPModel.create({
    email,
    otp,
    payload: { name, email, mobile },
    expiresAt: new Date(Date.now() + OTP_EXPIRY),
  });

  // await sendEmail(email, otp);
  console.log({ otp });

  return true;
};

/* -----------------------------------------------------
   LOGIN → SEND OTP
----------------------------------------------------- */
exports.login = async (req, res) => {
  const { query } = req.body;

  if (!query) {
    throw new ApiError(statusCode.BAD_REQUEST, "email or mobile required");
  }

  if (!query.includes("@") || !query.includes(".")) {
    if (query.length !== 10) {
      throw new ApiError(
        statusCode.BAD_REQUEST,
        "Invalid mobile number or email"
      );
    }
  }

  const user = await userModel.findOne({
    $or: [{ email: query }, { mobile: query }],
  });

  if (!user) throw new ApiError(statusCode.NOT_FOUND, "User not found");
  if (user.isAccountBlocked)
    throw new ApiError(statusCode.FORBIDDEN, "Account blocked");

  const otp = generateOtp();

  await OTPModel.deleteMany({ email: user.email });

  await OTPModel.create({
    email: user.email,
    otp,
    payload: null,
    expiresAt: new Date(Date.now() + OTP_EXPIRY),
  });

  // await sendEmail(user.email, otp);
  console.log({ otp });

  return { email: user.email };
};

/* -----------------------------------------------------
   VERIFY OTP → REGISTER OR LOGIN
----------------------------------------------------- */
// exports.verify = async (req, res) => {
//   const { email, otp, deviceId, platform } = req.body;

//   if (!email || !otp || !deviceId || !platform) {
//     throw new ApiError(
//       statusCode.BAD_REQUEST,
//       "Please provide all required fields"
//     );
//   }

//   const otpRecord = await OTPModel.findOne({ email, otp });
//   if (!otpRecord) throw new ApiError(statusCode.BAD_REQUEST, "Invalid OTP");
//   if (otpRecord.expiresAt < new Date())
//     throw new ApiError(statusCode.BAD_REQUEST, "OTP expired");

//   let user = await userModel.findOne({ email });

//   if (!user && otpRecord.payload) {
//     user = await userModel.create({
//       ...otpRecord.payload,
//       verified: true,
//       isOnline: true,
//     });
//   }

//   if (!user) throw new ApiError(statusCode.NOT_FOUND, "User not found");
//   if (user.isAccountBlocked)
//     throw new ApiError(statusCode.FORBIDDEN, "Account blocked");

//   /* -------------------------------------------------
//      🔥 DEVICE MANAGEMENT (NO DUPLICATES – FIXED)
//   ------------------------------------------------- */
//   const deviceUid = hashDeviceId(deviceId);

//   let existingDevice = await DeviceModel.findOne({
//     userId: user._id,
//     deviceUid,
//   });

//   if (existingDevice) {
//     existingDevice.isActive = true;
//     existingDevice.lastActiveAt = new Date();
//     existingDevice.platform = platform || existingDevice.platform;
//     await existingDevice.save();
//   } else {
//     existingDevice = await DeviceModel.create({
//       userId: user._id,
//       deviceUid,
//       platform: platform || "android",
//       isActive: true,
//       lastActiveAt: new Date(),
//     });
//   }

//   /* -------------------------------------------------
//      USER STATUS
//   ------------------------------------------------- */
//   user.verified = true;
//   user.isOnline = true;
//   await user.save();
//   await OTPModel.deleteMany({ email });

//   /* -------------------------------------------------
//      SESSION (ONE ACTIVE SESSION PER DEVICE)
//   ------------------------------------------------- */
//   let session = await SessionModel.findOne({
//     userId: user._id,
//     deviceId: existingDevice._id,
//     isActive: true,
//   });

//   const newSessionToken = crypto.randomBytes(48).toString("hex");
//   const newExpiresAt = new Date(Date.now() + SESSION_EXPIRY);

//   if (session) {
//     session.sessionToken = newSessionToken;
//     session.expiresAt = newExpiresAt;
//     await session.save();
//   } else {
//     session = await SessionModel.create({
//       userId: user._id,
//       deviceId: existingDevice._id,
//       sessionToken: newSessionToken,
//       isActive: true,
//       expiresAt: newExpiresAt,
//     });
//   }

//   return {
//     user: {
//       _id: user._id,
//       name: user.name,
//       email: user.email,
//       mobile: user.mobile,
//     },
//     session: {
//       token: newSessionToken,
//       expiresAt: newExpiresAt,
//     },
//   };
// };

exports.verify = async (req, res) => {
  const { email, otp, deviceId, platform } = req.body;

  /* -------------------------------------------------
     BASIC VALIDATION
  ------------------------------------------------- */
  if (!email || !otp || !deviceId || !platform) {
    throw new ApiError(statusCode.BAD_REQUEST, "Missing fields");
  }

  /* -------------------------------------------------
     OTP VALIDATION
  ------------------------------------------------- */
  const otpRecord = await OTPModel.findOne({ email, otp });
  if (!otpRecord) {
    throw new ApiError(statusCode.BAD_REQUEST, "Invalid OTP");
  }

  if (otpRecord.expiresAt < new Date()) {
    throw new ApiError(statusCode.BAD_REQUEST, "OTP expired");
  }

  /* -------------------------------------------------
     USER FIND / CREATE
  ------------------------------------------------- */
  let user = await userModel.findOne({ email });

  if (!user && otpRecord.payload) {
    user = await userModel.create({
      ...otpRecord.payload,
      verified: true,
      isOnline: true,
    });
  }

  if (!user) {
    throw new ApiError(statusCode.NOT_FOUND, "User not found");
  }

  if (user.isAccountBlocked) {
    throw new ApiError(statusCode.FORBIDDEN, "Account blocked");
  }

  /* -------------------------------------------------
     🔒 DEVICE MANAGEMENT (PLATFORM UNIQUE)
     one user → one platform → one device
  ------------------------------------------------- */
  let device = await DeviceModel.findOne({
    userId: user._id,
    platform, // 🔥 PLATFORM IS UNIQUE KEY
  });

  const hashedDeviceId = await bcrypt.hash(String(deviceId), 10);

  if (!device) {
    // 🆕 First time login for this platform
    device = await DeviceModel.create({
      userId: user._id,
      deviceUid: hashedDeviceId,
      platform,
      isActive: true,
      lastActiveAt: new Date(),
    });
  } else {
    // 🔁 SAME PLATFORM → REPLACE DEVICE
    device.deviceUid = hashedDeviceId;
    device.isActive = true;
    device.lastActiveAt = new Date();
    await device.save();
  }

  /* -------------------------------------------------
     🔐 SESSION MANAGEMENT (REPLACE ONLY)
     same user + same device → same row
  ------------------------------------------------- */
  const newSessionToken = crypto.randomBytes(48).toString("hex");
  const newExpiresAt = new Date(Date.now() + SESSION_EXPIRY);

  await SessionModel.findOneAndUpdate(
    {
      userId: user._id,
      deviceId: device._id,
    },
    {
      $set: {
        sessionToken: newSessionToken,
        expiresAt: newExpiresAt,
        isActive: true,
      },
    },
    {
      new: true,
      upsert: true, // 🔥 NO DUPLICATE SESSION
    }
  );

  /* -------------------------------------------------
     USER STATUS UPDATE
  ------------------------------------------------- */
  user.isOnline = true;
  user.verified = true;
  await user.save();

  await OTPModel.deleteMany({ email });

  /* -------------------------------------------------
     RESPONSE
  ------------------------------------------------- */
  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
    },
    session: {
      token: newSessionToken,
      expiresAt: newExpiresAt,
    },
  };
};



/* -----------------------------------------------------
   LOGOUT (Single Device)
----------------------------------------------------- */
exports.logout = async (req, res) => {
  const { sessionToken } = req.body;

  if (!sessionToken) {
    throw new ApiError(statusCode.BAD_REQUEST, "Missing session token");
  }

  const session = await SessionModel.findOneAndUpdate(
    { sessionToken, isActive: true },
    { isActive: false }
  );

  if (!session) {
    throw new ApiError(statusCode.NOT_FOUND, "Session not found");
  }

  await DeviceModel.findByIdAndUpdate(session.deviceId, {
    isActive: false,
    lastActiveAt: new Date(),
  });

  const activeSessions = await SessionModel.find({
    userId: session.userId,
    isActive: true,
  });

  if (activeSessions.length === 0) {
    await userModel.findByIdAndUpdate(session.userId, {
      isOnline: false,
      lastSeen: new Date(),
    });
  }

  return true;
};

/* -----------------------------------------------------
   LOGOUT ALL DEVICES
----------------------------------------------------- */
exports.logoutAll = async (req, res) => {
  const { sessionToken } = req.body;

  if (!sessionToken) {
    throw new ApiError(statusCode.BAD_REQUEST, "Missing session token");
  }

  const session = await SessionModel.findOne({ sessionToken });
  if (!session) {
    throw new ApiError(statusCode.UNAUTHORIZED, "Invalid session");
  }

  await SessionModel.updateMany(
    { userId: session.userId },
    { isActive: false }
  );

  await DeviceModel.updateMany(
    { userId: session.userId },
    { isActive: false }
  );

  await userModel.findByIdAndUpdate(session.userId, {
    isOnline: false,
    lastSeen: new Date(),
  });

  return true;
};

/* -----------------------------------------------------
   SESSION REFRESH
----------------------------------------------------- */
exports.refresh = async (req, res) => {
  const { sessionToken } = req.body;

  if (!sessionToken) {
    throw new ApiError(statusCode.BAD_REQUEST, "Missing session token");
  }

  const session = await SessionModel.findOne({
    sessionToken,
    isActive: true,
  });

  if (!session || session.expiresAt < new Date()) {
    throw new ApiError(statusCode.UNAUTHORIZED, "Session expired or invalid");
  }

  const newSessionToken = crypto.randomBytes(48).toString("hex");
  const newExpiresAt = new Date(Date.now() + SESSION_EXPIRY);

  session.sessionToken = newSessionToken;
  session.expiresAt = newExpiresAt;
  await session.save();

  return {
    session: {
      token: newSessionToken,
      expiresAt: newExpiresAt,
    },
  };
};
