import { Pin } from "../models/pinModels.js";
import { User } from "../models/userModels.js";
import { Board } from "../models/boardModels.js";
import { Notification } from "../models/notificationModels.js";
import TryCatch from "../utils/TryCatch.js";
import getDataUrl from "../utils/urlGenerator.js";
import cloudinary from "cloudinary";
import { getReceiverSocketId, io } from "../index.js";

// Create Pin
export const createPin = TryCatch(async (req, res) => {
  const { title, pin, category } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: "Image file is required" });
  }

  const fileUrl = getDataUrl(req.file);
  const cloud = await cloudinary.v2.uploader.upload(fileUrl.content, {
    folder: "moodnest_pins",
  });

  const newPin = await Pin.create({
    title,
    pin,
    category: category || "General",
    image: {
      id: cloud.public_id,
      url: cloud.secure_url,
    },
    owner: req.user._id,
  });

  res.status(201).json({
    message: "Pin Created Successfully",
    pin: newPin,
  });
});

// Get All Pins
export const getAllPins = TryCatch(async (req, res) => {
  const pins = await Pin.find()
    .sort({ createdAt: -1 })
    .populate("owner", "name userPic");

  res.json(pins);
});

// Get Single Pin with Related Pins
export const getSinglePin = TryCatch(async (req, res) => {
  const pin = await Pin.findById(req.params.id)
    .populate("owner", "name email userPic bio followers")
    .populate("comments.user", "name userPic");

  if (!pin) {
    return res.status(404).json({ message: "Pin not found" });
  }

  // Get related pins in same category or by same owner
  const relatedPins = await Pin.find({
    _id: { $ne: pin._id },
    $or: [{ category: pin.category }, { owner: pin.owner._id }],
  })
    .limit(8)
    .populate("owner", "name userPic");

  res.json({ pin, relatedPins });
});

// Like / Unlike Pin
export const likePin = TryCatch(async (req, res) => {
  const pin = await Pin.findById(req.params.id);

  if (!pin) {
    return res.status(404).json({ message: "Pin not found" });
  }

  const userId = req.user._id;
  const isLiked = pin.likes.includes(userId);

  if (isLiked) {
    pin.likes = pin.likes.filter((id) => id.toString() !== userId.toString());
    await pin.save();
    res.json({ message: "Unliked pin", isLiked: false, likesCount: pin.likes.length });
  } else {
    pin.likes.push(userId);
    await pin.save();

    // Create Notification if liker is not owner
    if (pin.owner.toString() !== userId.toString()) {
      const notification = await Notification.create({
        recipient: pin.owner,
        sender: userId,
        type: "like",
        pin: pin._id,
      });

      const receiverSocketId = getReceiverSocketId(pin.owner);
      if (receiverSocketId && io) {
        io.to(receiverSocketId).emit("newNotification", notification);
      }
    }

    res.json({ message: "Liked pin", isLiked: true, likesCount: pin.likes.length });
  }
});

// Comment on Pin
export const commentOnPin = TryCatch(async (req, res) => {
  const pin = await Pin.findById(req.params.id);

  if (!pin)
    return res.status(404).json({
      message: "No Pin with this id",
    });

  if (!req.body.comment || !req.body.comment.trim()) {
    return res.status(400).json({ message: "Comment content is required" });
  }

  const commentObj = {
    user: req.user._id,
    name: req.user.name,
    userPic: req.user.userPic?.url || "",
    comment: req.body.comment,
    createdAt: new Date(),
  };

  pin.comments.push(commentObj);
  await pin.save();

  // Create Notification if commenter is not owner
  if (pin.owner.toString() !== req.user._id.toString()) {
    const notification = await Notification.create({
      recipient: pin.owner,
      sender: req.user._id,
      type: "comment",
      pin: pin._id,
      messageText: req.body.comment.substring(0, 30),
    });

    const receiverSocketId = getReceiverSocketId(pin.owner);
    if (receiverSocketId && io) {
      io.to(receiverSocketId).emit("newNotification", notification);
    }
  }

  res.json({
    message: "Comment Added",
    comments: pin.comments,
  });
});

// Delete Comment
export const deleteComment = TryCatch(async (req, res) => {
  const pin = await Pin.findById(req.params.id);

  if (!pin)
    return res.status(404).json({
      message: "No Pin with this id",
    });

  if (!req.query.commentId)
    return res.status(400).json({
      message: "Please provide comment id",
    });

  const commentIndex = pin.comments.findIndex(
    (item) => item._id.toString() === req.query.commentId.toString()
  );

  if (commentIndex === -1) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }

  const comment = pin.comments[commentIndex];

  if (
    comment.user.toString() === req.user._id.toString() ||
    pin.owner.toString() === req.user._id.toString()
  ) {
    pin.comments.splice(commentIndex, 1);
    await pin.save();

    return res.json({
      message: "Comment Deleted",
      comments: pin.comments,
    });
  } else {
    return res.status(403).json({
      message: "Unauthorized to delete this comment",
    });
  }
});

// Save Pin with Reason ("Why I Saved This")
export const savePinWithReason = TryCatch(async (req, res) => {
  const { pinId } = req.params;
  const { boardId, saveReason, customNote } = req.body;

  const pin = await Pin.findById(pinId);
  if (!pin) return res.status(404).json({ message: "Pin not found" });

  const user = await User.findById(req.user._id);
  const existingSaveIndex = user.savedPins.findIndex(
    (sp) => sp.pin.toString() === pinId
  );

  const reason = saveReason || "Personal Collection";
  const note = customNote || "";

  if (existingSaveIndex !== -1) {
    // Update existing save reason
    user.savedPins[existingSaveIndex].saveReason = reason;
    user.savedPins[existingSaveIndex].customNote = note;
    if (boardId) user.savedPins[existingSaveIndex].board = boardId;
  } else {
    user.savedPins.push({
      pin: pinId,
      board: boardId || null,
      saveReason: reason,
      customNote: note,
    });
  }

  await user.save();

  // If a board was specified, update the board as well
  if (boardId) {
    const board = await Board.findById(boardId);
    if (board && board.owner.toString() === req.user._id.toString()) {
      const pinIndexInBoard = board.pins.findIndex(
        (p) => p.pin.toString() === pinId
      );
      if (pinIndexInBoard !== -1) {
        board.pins[pinIndexInBoard].saveReason = reason;
        board.pins[pinIndexInBoard].customNote = note;
      } else {
        board.pins.push({
          pin: pinId,
          saveReason: reason,
          customNote: note,
        });
      }
      if (!board.coverImage) {
        board.coverImage = pin.image?.url || "";
      }
      await board.save();
    }
  }

  // Send notification to owner if not saved by self
  if (pin.owner.toString() !== req.user._id.toString()) {
    const notification = await Notification.create({
      recipient: pin.owner,
      sender: req.user._id,
      type: "save",
      pin: pin._id,
    });

    const receiverSocketId = getReceiverSocketId(pin.owner);
    if (receiverSocketId && io) {
      io.to(receiverSocketId).emit("newNotification", notification);
    }
  }

  res.json({
    message: "Pin saved successfully",
    savedPins: user.savedPins,
  });
});

// Search & Filter Pins
export const searchPins = TryCatch(async (req, res) => {
  const { query, category } = req.query;

  let filter = {};
  if (category && category !== "All") {
    filter.category = category;
  }

  if (query) {
    filter.$or = [
      { title: { $regex: query, $options: "i" } },
      { pin: { $regex: query, $options: "i" } },
    ];
  }

  const pins = await Pin.find(filter)
    .sort({ createdAt: -1 })
    .populate("owner", "name userPic");

  res.json(pins);
});

// Delete Pin
export const deletePin = TryCatch(async (req, res) => {
  const pin = await Pin.findById(req.params.id);

  if (!pin)
    return res.status(404).json({
      message: "No Pin with this id",
    });

  if (pin.owner.toString() !== req.user._id.toString())
    return res.status(403).json({
      message: "Unauthorized",
    });

  if (pin.image && pin.image.id) {
    await cloudinary.v2.uploader.destroy(pin.image.id).catch(() => {});
  }

  await pin.deleteOne();

  res.json({
    message: "Pin Deleted",
  });
});

// Update Pin
export const updatePin = TryCatch(async (req, res) => {
  const pin = await Pin.findById(req.params.id);

  if (!pin)
    return res.status(404).json({
      message: "No Pin with this id",
    });

  if (pin.owner.toString() !== req.user._id.toString())
    return res.status(403).json({
      message: "Unauthorized",
    });

  if (req.body.title) pin.title = req.body.title;
  if (req.body.pin) pin.pin = req.body.pin;
  if (req.body.category) pin.category = req.body.category;

  await pin.save();

  res.json({
    message: "Pin updated",
    pin,
  });
});