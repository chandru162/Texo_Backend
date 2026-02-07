const bcrypt = require("bcrypt");
const {
  userModel,
  DeviceModel,
  SessionModel,
} = require("../models/model_Index");

module.exports = function (io) {
  /* -------------------------------------------------
     🔐 SOCKET AUTH (SESSION BASED)
  ------------------------------------------------- */
  io.use(async (socket, next) => {
    const SESSION_EXPIRY = 30 * 24 * 60 * 60 * 1000;

    try {
      const sessionToken = socket.handshake.auth?.sessionToken;
      if (!sessionToken) {
        return next(new Error("No session token"));
      }

      const session = await SessionModel.findOne({
        sessionToken,
        isActive: true,
      });

      if (!session || session.expiresAt < new Date()) {
        if (session) {
          session.isActive = false;
          await session.save();
        }
        return next(new Error("Invalid or expired session"));
      }

      // 🔄 refresh expiry
      session.expiresAt = new Date(Date.now() + SESSION_EXPIRY);
      await session.save();

      // 🔥 attach to socket (SOURCE OF TRUTH)
      socket.session = session;
      socket.userId = session.userId.toString();
      socket.deviceId = session.deviceId.toString();

      next();
    } catch (err) {
      console.error("❌ socket auth error:", err);
      next(new Error("Unauthorized"));
    }
  });

  /* -------------------------------------------------
     🟢 CONNECTION
  ------------------------------------------------- */
  io.on("connection", (socket) => {
    console.log(
      `🟢 Socket connected | user ${socket.userId} | socket ${socket.id}`
    );

    /* ---------------------------------------------
       🟢 USER ONLINE (NO PARAMS FROM CLIENT)
    --------------------------------------------- */
    socket.on("user-online", async () => {
      try {
        const userId = socket.userId;
        const deviceId = socket.deviceId;

        const user = await userModel.findById(userId);
        if (!user) return;

        const device = await DeviceModel.findById(deviceId);
        if (!device) return;

        // mark device online
        device.isActive = true;
        device.socketId = socket.id;
        device.lastActiveAt = new Date();
        await device.save();

        // active devices
        const activeDevices = await DeviceModel.find({
          userId,
          isActive: true,
        });

        user.isOnline = true;
        await user.save();

        console.log(
          `🟢 User ${user.name} ONLINE | devices ${activeDevices.length}`
        );

        // 🔥 ONLY REQUIRED DATA
        io.emit("presence-update", {
          userId: user._id,
          name: user.name,
          devices: activeDevices.map((d) => ({
            platform: d.platform,
          })),
        });
      } catch (err) {
        console.error("❌ user-online error:", err);
      }
    });

    /* ---------------------------------------------
       🔴 DISCONNECT
    --------------------------------------------- */
    socket.on("disconnect", async (reason) => {
      try {
        console.log(
          `🔴 Socket disconnected | ${socket.id} | reason: ${reason}`
        );

        const device = await DeviceModel.findOne({
          socketId: socket.id,
        });

        if (!device) return;

        device.isActive = false;
        device.socketId = null;
        device.lastActiveAt = new Date();
        await device.save();

        const activeDevices = await DeviceModel.find({
          userId: socket.userId,
          isActive: true,
        });

        const user = await userModel.findById(socket.userId);
        if (!user) return;

        user.isOnline = activeDevices.length > 0;
        if (!user.isOnline) user.lastSeen = new Date();
        await user.save();

        console.log(
          `🔴 User ${user.name} ${user.isOnline ? "ONLINE" : "OFFLINE"}`
        );

        io.emit("presence-update", {
          userId: user._id,
          status: user.isOnline ? "online" : "offline",
        });
      } catch (err) {
        console.error("❌ disconnect error:", err);
      }
    });
  });
};
