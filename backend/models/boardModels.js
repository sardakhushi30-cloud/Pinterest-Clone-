import mongoose from "mongoose";

const boardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pins: [
      {
        pin: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Pin",
          required: true,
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
    coverImage: {
      type: String,
      default: "",
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Board = mongoose.model("Board", boardSchema);
