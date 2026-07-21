import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    bio: {
      type: String,
      default: "Visual enthusiast on MoodNest ✨",
    },
    userPic: {
      id: { type: String, default: "" },
      url: { type: String, default: "" },
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    savedPins: [
      {
        pin: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Pin",
          required: true,
        },
        board: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Board",
        },
        saveReason: {
          type: String,
          enum: [
            "Future Project",
            "College Work",
            "Design Inspiration",
            "Color Palette",
            "Photography Reference",
            "Personal Collection",
            "Custom Note",
          ],
          default: "Personal Collection",
        },
        customNote: {
          type: String,
          default: "",
        },
        savedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model("User", schema);