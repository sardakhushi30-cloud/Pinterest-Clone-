import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import uploadFile from "../middleware/multer.js";
import {
  createPin,
  getAllPins,
  getSinglePin,
  commentOnPin,
  deleteComment,
  deletePin,
  updatePin,
  likePin,
  savePinWithReason,
  searchPins,
} from "../controllers/pinControllers.js";

const router = express.Router();

router.post("/new", isAuth, uploadFile, createPin);
router.get("/all", getAllPins);
router.get("/search", searchPins);
router.get("/:id", isAuth, getSinglePin);
router.put("/like/:id", isAuth, likePin);
router.post("/save/:pinId", isAuth, savePinWithReason);
router.post("/comment/:id", isAuth, commentOnPin);
router.delete("/comment/:id", isAuth, deleteComment);
router.put("/:id", isAuth, updatePin);
router.delete("/:id", isAuth, deletePin);

export default router;