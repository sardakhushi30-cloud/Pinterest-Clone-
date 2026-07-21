import { Board } from "../models/boardModels.js";
import { User } from "../models/userModels.js";
import TryCatch from "../utils/TryCatch.js";

// Create Board
export const createBoard = TryCatch(async (req, res) => {
  const { name, description, isPrivate } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Board name is required" });
  }

  const board = await Board.create({
    name,
    description: description || "",
    isPrivate: Boolean(isPrivate),
    owner: req.user._id,
  });

  res.status(201).json({
    message: "Board created successfully",
    board,
  });
});

// Get User's Boards
export const getUserBoards = TryCatch(async (req, res) => {
  const userId = req.params.userId || req.user._id;

  const isOwner = req.user && req.user._id.toString() === userId.toString();
  const query = { owner: userId };
  if (!isOwner) {
    query.isPrivate = false;
  }

  const boards = await Board.find(query).sort({ updatedAt: -1 }).populate({
    path: "pins.pin",
    select: "title image owner",
  });

  res.json(boards);
});

// Get Single Board details
export const getBoardDetails = TryCatch(async (req, res) => {
  const board = await Board.findById(req.params.id)
    .populate("owner", "name email userPic")
    .populate({
      path: "pins.pin",
      populate: {
        path: "owner",
        select: "name userPic",
      },
    });

  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }

  if (
    board.isPrivate &&
    (!req.user || req.user._id.toString() !== board.owner._id.toString())
  ) {
    return res.status(403).json({ message: "This board is private" });
  }

  res.json(board);
});

// Add Pin to Board (with Save Reason & Custom Note)
export const addPinToBoard = TryCatch(async (req, res) => {
  const { boardId, pinId, saveReason, customNote } = req.body;

  const board = await Board.findById(boardId);
  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }

  if (board.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Unauthorized to edit this board" });
  }

  const existingPinIndex = board.pins.findIndex(
    (p) => p.pin.toString() === pinId
  );

  if (existingPinIndex !== -1) {
    board.pins[existingPinIndex].saveReason = saveReason || "Personal Collection";
    board.pins[existingPinIndex].customNote = customNote || "";
  } else {
    board.pins.push({
      pin: pinId,
      saveReason: saveReason || "Personal Collection",
      customNote: customNote || "",
    });
  }

  await board.save();

  // Also record in User's savedPins array
  const user = await User.findById(req.user._id);
  const userPinIndex = user.savedPins.findIndex(
    (sp) => sp.pin.toString() === pinId
  );

  if (userPinIndex !== -1) {
    user.savedPins[userPinIndex].board = boardId;
    user.savedPins[userPinIndex].saveReason = saveReason || "Personal Collection";
    user.savedPins[userPinIndex].customNote = customNote || "";
  } else {
    user.savedPins.push({
      pin: pinId,
      board: boardId,
      saveReason: saveReason || "Personal Collection",
      customNote: customNote || "",
    });
  }

  await user.save();

  res.json({
    message: "Pin saved to board successfully",
    board,
  });
});

// Remove Pin from Board
export const removePinFromBoard = TryCatch(async (req, res) => {
  const { boardId, pinId } = req.params;

  const board = await Board.findById(boardId);
  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }

  if (board.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Unauthorized" });
  }

  board.pins = board.pins.filter((p) => p.pin.toString() !== pinId);
  await board.save();

  res.json({
    message: "Pin removed from board",
    board,
  });
});

// Delete Board
export const deleteBoard = TryCatch(async (req, res) => {
  const board = await Board.findById(req.params.id);
  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }

  if (board.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Unauthorized" });
  }

  await board.deleteOne();

  res.json({ message: "Board deleted successfully" });
});
