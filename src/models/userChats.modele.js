const mongoose = require("mongoose");
const { Schema } = mongoose;

const UserChatSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    chatId: {
      type: Schema.Types.ObjectId,
      ref: "chat",
      required: true,
    },

    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "message",
      default: null,
    },

    unreadCount: {
      type: Number,
      default: 0,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

UserChatSchema.index(
  { userId: 1, chatId: 1 },
  { unique: true }
);

module.exports = mongoose.model("userChats", UserChatSchema);
