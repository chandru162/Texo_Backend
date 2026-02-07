const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    isGroup: {
      type: Boolean,
      default: false,
    },

    chatName: {
      type: String,
      trim: true,
    },

    // ✅ Optional group profile image
    chatImage: {
      type: String,
      default: "",
    },

    // ✅ Users in the chat (1-to-1 or group)
    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user", // must match your userModel export name
      },
    ],

    // ✅ Group admin (null for personal chat)
    groupAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },

    // ✅ Store last message reference
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "message",
    },

    // ✅ Optional: typing or presence fields (for UI updates)
    typingUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],

    // ✅ Group description (optional)
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("chat", chatSchema);
