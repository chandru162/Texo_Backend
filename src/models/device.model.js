const mongoose = require("mongoose");
const { Schema } = mongoose;

// Device schema (each phone / browser)
const DeviceSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
      index: true,
    },

    // 🔑 SHA256 hash of deviceId (NOT bcrypt)
    deviceUid: {
      type: String,
      required: true,
    },

    socketId: {
      type: String,
      default: null,
    },

    platform: {
      type: String,
      enum: ["android", "ios", "web"],
      default: "android",
    },

    lastActiveAt: {
      type: Date,
      default: Date.now,
    },

    isActive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

/* -----------------------------------------------------
   🔒 CRITICAL: PREVENT DUPLICATE DEVICES
   Same user + same device = ONLY ONE RECORD
----------------------------------------------------- */
DeviceSchema.index(
  { userId: 1, platform: 1, deviceUid: 1},
  { unique: true }
);

const DeviceModel = mongoose.model("devices", DeviceSchema);
module.exports = DeviceModel;
