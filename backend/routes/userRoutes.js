import express from "express";
import {
  registerUser,
  loginUser,
  myProfile,
  userProfile,
  followAndUnfollowUser,
  logOutUser,
  updateProfile,
  getFollowersList,
  getFollowingList,
  searchUsers,
  getSavedPins,
} from "../controllers/userControllers.js";
import { isAuth } from "../middleware/isAuth.js";
import uploadFile from "../middleware/multer.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", isAuth, myProfile);
router.get("/logout", isAuth, logOutUser);
router.get("/search", isAuth, searchUsers);
router.put("/update", isAuth, uploadFile, updateProfile);
router.get("/saved", isAuth, getSavedPins);
router.get("/saved/:id", isAuth, getSavedPins);
router.get("/:id", isAuth, userProfile);
router.post("/follow/:id", isAuth, followAndUnfollowUser);
router.get("/:id/followers", isAuth, getFollowersList);
router.get("/:id/following", isAuth, getFollowingList);

export default router;