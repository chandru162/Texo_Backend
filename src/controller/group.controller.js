const { ChatModel, userModel } = require("../models/model_Index");
const { ApiError, Response } = require("../../src/utils/handler");
const statusCode = require("http-status").default;

// ✅ Create new group
exports.createGroup = async (req, res) => {
  const { groupName, users, adminId } = req.body;

  if (!groupName || !users || users.length < 2) {
    throw new ApiError(
      statusCode.BAD_REQUEST,
      "Group must have at least 2 members!"
    );
  }

  const admin = await userModel.findById(adminId);
  if (!admin) throw new ApiError(statusCode.NOT_FOUND, "Admin not found!");

  // include admin in group users
  if (!users.includes(adminId)) users.push(adminId);

  const group = await ChatModel.create({
    chatName: groupName,
    users,
    isGroup: true,
    groupAdmin: adminId,
  });

  const fullGroup = await ChatModel.findById(group._id)
    .populate("users", "name email profilePic")
    .populate("groupAdmin", "name email");

  const response = Response(true, fullGroup, "Group created successfully");
  res.status(statusCode.CREATED).send(response);
};

// ✅ Rename group (Admin only)
exports.renameGroup = async (req, res) => {
  const { chatId, newName, userId } = req.body;

  const group = await ChatModel.findById(chatId);
  if (!group || !group.isGroup)
    throw new ApiError(statusCode.NOT_FOUND, "Group not found!");

  if (group.groupAdmin.toString() !== userId)
    throw new ApiError(statusCode.FORBIDDEN, "Only admin can rename group!");

  group.chatName = newName;
  await group.save();

  const updated = await ChatModel.findById(chatId)
    .populate("users", "name email profilePic")
    .populate("groupAdmin", "name email");

  const response = Response(true, updated, "Group renamed successfully");
  res.status(statusCode.OK).send(response);
};

// ✅ Add user to group (Admin only)
exports.addUserToGroup = async (req, res) => {
  const { chatId, userId, adminId } = req.body;

  const group = await ChatModel.findById(chatId);
  if (!group || !group.isGroup)
    throw new ApiError(statusCode.NOT_FOUND, "Group not found!");

  if (group.groupAdmin.toString() !== adminId)
    throw new ApiError(statusCode.FORBIDDEN, "Only admin can add members!");

  if (group.users.includes(userId)) {
    throw new ApiError(statusCode.BAD_REQUEST, "User already in group!");
  }

  group.users.push(userId);
  await group.save();

  const updated = await ChatModel.findById(chatId)
    .populate("users", "name email profilePic")
    .populate("groupAdmin", "name email");

  const response = Response(true, updated, "User added to group");
  res.status(statusCode.OK).send(response);
};

// ✅ Remove user from group (Admin only)
exports.removeUserFromGroup = async (req, res) => {
  const { chatId, userId, adminId } = req.body;

  const group = await ChatModel.findById(chatId);
  if (!group || !group.isGroup)
    throw new ApiError(statusCode.NOT_FOUND, "Group not found!");

  if (group.groupAdmin.toString() !== adminId)
    throw new ApiError(statusCode.FORBIDDEN, "Only admin can remove members!");

  group.users = group.users.filter((id) => id.toString() !== userId.toString());
  await group.save();

  const updated = await ChatModel.findById(chatId)
    .populate("users", "name email profilePic")
    .populate("groupAdmin", "name email");

  const response = Response(true, updated, "User removed from group");
  res.status(statusCode.OK).send(response);
};
