const { ChatModel, userModel, messageModel } = require("../models/model_Index");
const { ApiError, Response } = require("../utils/handler");
const httpStatus = require("http-status").default;

// ✅ Create or open chat (1-to-1)
exports.createChat = async (req, res) => {
  const { userId, targetUserId } = req.body;

  if (!userId || !targetUserId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Missing userId or targetUserId!");
  }

  // Check if chat already exists between both users
  let chat = await ChatModel.findOne({
    isGroup: false,
    users: { $all: [userId, targetUserId] },
  });

  if (!chat) {
    chat = await ChatModel.create({
      users: [userId, targetUserId],
      isGroup: false,
    });
  }

  const populated = await chat.populate("users", "name email profilePic");
  const response = Response(true, populated, "Chat created or fetched successfully");
  res.status(httpStatus.OK).send(response);
};

// ✅ Get all chats of a user
exports.getUserChats = async (req, res) => {
  const { userId } = req.params;

  const chats = await ChatModel
    .find({ users: userId })
    .populate("users", "name email profilePic isActive")
    .populate("lastMessage")
    .sort({ updatedAt: -1 });

  const response = Response(true, chats, "Chats fetched successfully");
  res.status(httpStatus.OK).send(response);
};

// ✅ Get a single chat by ID
exports.getChatById = async (req, res) => {
  const { chatId } = req.params;

  const chat = await ChatModel
    .findById(chatId)
    .populate("users", "name email profilePic isActive")
    .populate("lastMessage");

  if (!chat) throw new ApiError(httpStatus.NOT_FOUND, "Chat not found!");

  const response = Response(true, chat, "Chat fetched successfully");
  res.status(httpStatus.OK).send(response);
};
