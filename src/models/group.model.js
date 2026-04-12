const mongoose = require("mongoose");
const { Schema } = mongoose;

const groupSchema = new Schema(
  {
    groupName: {
      type: String,
      required: true,
    },

    groupImage: {
      type: String,
      default: "",
    },

    groupDescription: {
      type: String,
      default: "",
    },

    groupMembers: [
      {
        type: Schema.Types.ObjectId,
        ref: "users",
      },
    ],

    groupAdmins: [
      {
        type: Schema.Types.ObjectId,
        ref: "users",
      },
    ],

    chatId: {
      type: Schema.Types.ObjectId,
      ref: "chat",
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("groups", groupSchema);
