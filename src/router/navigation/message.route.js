const express = require("express");
const router = express.Router();
const messageController = require("../../controller/message.controller");

router.get("/:chatId", messageController.getMessages);
router.delete("/:messageId", messageController.deleteMessage);

module.exports = router;

