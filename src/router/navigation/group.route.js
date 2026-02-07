const express = require("express");
const router = express.Router();
const { groupController } = require("../../controller/controller_Index");

// ✅ Create new group
router.post("/create", groupController.createGroup);

// ✅ Rename group (Admin only)
router.put("/rename", groupController.renameGroup);

// ✅ Add user to group (Admin only)
router.put("/addUser", groupController.addUserToGroup);

// ✅ Remove user from group (Admin only)
router.put("/removeUser", groupController.removeUserFromGroup);

// 🆕 ✅ Transfer admin role (optional future use)
router.put("/transferAdmin", async (req, res, next) => {
  try {
    const { chatId, newAdminId, currentAdminId } = req.body;
    const group = await require("../../models/model_Index").ChatModel.findById(chatId);

    if (!group || !group.isGroup)
      return res.status(404).json({ success: false, message: "Group not found" });

    if (group.groupAdmin.toString() !== currentAdminId)
      return res.status(403).json({ success: false, message: "Only current admin can transfer role" });

    group.groupAdmin = newAdminId;
    await group.save();

    res.status(200).json({ success: true, message: "Admin transferred successfully", group });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
