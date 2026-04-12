const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "chat",
      required: true,
      index: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
      index: true,
    },

    content: {
      type: String,
      trim: true,
      default: null,
    },

    media: {
      type: String,
      default: null,
    },

    messageType: {
      type: String,
      enum: ["text", "image", "audio", "video", "file"],
      default: "text",
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedFor: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
    ],

    deliveryBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
    ],

    seenBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
    ],
  },
  {
    timestamps: true, 
  }
);

messageSchema.index({ chat: 1, createdAt: -1 });

module.exports = mongoose.model("message", messageSchema);
