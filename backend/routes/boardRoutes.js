import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import {
  createBoard,
  getUserBoards,
  getBoardDetails,
  addPinToBoard,
  removePinFromBoard,
  deleteBoard,
} from "../controllers/boardControllers.js";

const router = express.Router();

router.post("/new", isAuth, createBoard);
router.get("/user", isAuth, getUserBoards);
router.get("/user/:userId", isAuth, getUserBoards);
router.get("/:id", isAuth, getBoardDetails);
router.post("/save-pin", isAuth, addPinToBoard);
router.delete("/:boardId/pin/:pinId", isAuth, removePinFromBoard);
router.delete("/:id", isAuth, deleteBoard);

export default router;
