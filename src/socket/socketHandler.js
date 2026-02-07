// const userModel = require("../models/user.model");

// module.exports = function (io) {
//   io.on("connection", async (socket) => {
//     console.log("🟢 User connected:", socket.id);

//     // Step 1️⃣: On join
//     socket.on("join", async ({ userId, deviceId, platform }) => {
//       try {
//         const user = await userModel.findById(userId);
//         if (!user) return;

//         // Update or push new device session
//         const deviceIndex = user.devices.findIndex(
//           (d) => d.deviceId === deviceId
//         );

//         if (deviceIndex > -1) {
//           user.devices[deviceIndex].socketId = socket.id;
//           user.devices[deviceIndex].isOnline = true;
//           user.devices[deviceIndex].lastActiveAt = new Date();
//         } else {
//           user.devices.push({
//             deviceId,
//             socketId: socket.id,
//             platform,
//             isOnline: true,
//           });
//         }

//         await user.save();
//         console.log(`✅ ${user.name} is online`);
//       } catch (err) {
//         console.error("Socket join error:", err.message);
//       }
//     });

//     // Step 2️⃣: On disconnect
//     socket.on("disconnect", async () => {
//       console.log("🔴 User disconnected:", socket.id);
//       try {
//         const user = await userModel.findOne({ "devices.socketId": socket.id });
//         if (!user) return;

//         const device = user.devices.find((d) => d.socketId === socket.id);
//         if (device) {
//           device.isOnline = false;
//           device.lastActiveAt = new Date();
//         }

//         await user.save();
//       } catch (err) {
//         console.error("Socket disconnect error:", err.message);
//       }
//     });

//     // Step 3️⃣: Messaging example
//     socket.on("sendMessage", (data) => {
//       console.log("💬 New Message:", data);
//       io.emit("receiveMessage", data); // Broadcast to all for now
//     });
//   });
// };
