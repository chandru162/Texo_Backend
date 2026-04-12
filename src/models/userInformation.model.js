const mongoose = require("mongoose");
const { Schema } = mongoose;

const UserInformationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
      index: true,
    },

    myFriends: [
      {
        editableName: {
          type: String,
          default: null,
        },

        friendId: {
          type: Schema.Types.ObjectId,
          ref: "users",
          required: true,
        },
      },
    ],

    myGroups: [
      {
        isAdmin: {
          type: Boolean,
          default: false,
        },

        groupId: {
          type: Schema.Types.ObjectId,
          ref: "groups",
          required: true,
        },

        chatId: {
          type: Schema.Types.ObjectId,
          ref: "chat",
          required: true,
        },
      },
    ],

    blockedUsers: [
      {
        blockedUserId: {
          type: Schema.Types.ObjectId,
          ref: "users",
          required: true,
        },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("userInformation", UserInformationSchema);
