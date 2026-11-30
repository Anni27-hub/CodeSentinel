const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    githubId: {
      type: String,
      required: true,
    },

    username: {
      type: String,
      required: true,
    },

    avatar: {
      type: String,
    },

    accessToken: {
      type: String,
    },

    plan: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      default: "free",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);