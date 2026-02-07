const { chatModel, messageModel } = require("../models/model_Index");

module.exports = function (io) {
  io.on("connection", (socket) => {
    console.log("🟢 User connected:", socket.id);

    // 👉 Join a chat room
    socket.on("joinChat", (chatId) => {
      socket.join(chatId);
      console.log(`User joined chat: ${chatId}`);
    });

    // ✉️ Send message
    socket.on("sendMessage", async (data) => {
      try {
        const { chatId, senderId, content, messageType = "text", mediaUrl } =
          data;

        // Save message in DB
        const message = await messageModel.create({
          chatId,
          sender: senderId,
          content,
          messageType,
          mediaUrl: mediaUrl || null,
        });

        // Update last message in chat
        await chatModel.findByIdAndUpdate(chatId, { lastMessage: message._id });

        // Broadcast message to all users in chat room
        io.to(chatId).emit("receiveMessage", message);
      } catch (error) {
        console.error("Error sending message:", error);
      }
    });

    // 👁️ Message seen
    socket.on("messageSeen", async ({ chatId, userId, messageId }) => {
      try {
        await messageModel.findByIdAndUpdate(messageId, {
          $addToSet: { seenBy: userId },
        });
        io.to(chatId).emit("messageSeenUpdate", { messageId, userId });
      } catch (error) {
        console.error("Error updating seen:", error);
      }
    });

    // 📝 Typing indicator
    socket.on("typing", (chatId) => {
      socket.to(chatId).emit("typing", { chatId });
    });

    socket.on("stopTyping", (chatId) => {
      socket.to(chatId).emit("stopTyping", { chatId });
    });

    socket.on("disconnect", () => {
      console.log("🔴 User disconnected:", socket.id);
    });
  });
};
