const { MessageModel, chatModel } = require("../models/model_Index");
const { ApiError, Response } = require("../utils/handler");
const httpStatus = require("http-status").default;

// ✅ Get messages of a chat
exports.getMessages = async (req, res) => {
  const { chatId } = req.params;

  const messages = await MessageModel
    .find({ chatId })
    .populate("sender", "name profilePic")
    .sort({ createdAt: 1 });

  const response = Response(true, messages, "Messages fetched successfully");
  res.status(httpStatus.OK).send(response);
};

// ✅ Delete a message (optional)
exports.deleteMessage = async (req, res) => {
  const { messageId } = req.params;
  await MessageModel.findByIdAndDelete(messageId);

  const response = Response(true, {}, "Message deleted successfully");
  res.status(httpStatus.OK).send(response);
};


exports.deleteMessageForEveryone = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { userId } = req.body; // who’s deleting

    const message = await MessageModel.findById(messageId);
    if (!message) return res.status(404).json({ success: false, message: "Message not found" });

    // Only sender can delete for everyone
    if (message.sender.toString() !== userId)
      return res.status(403).json({ success: false, message: "Not authorized" });

    message.isDeleted = true;
    message.content = "🚫 Message deleted";
    await message.save();

    // Notify all users in that chat
    req.io.to(message.chat.toString()).emit("messageDeleted", { messageId });

    return res.json({ success: true, message: "Message deleted for everyone" });
  } catch (err) {
    console.error("Delete error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

