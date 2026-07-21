import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import {
  getNotifications,
  markNotificationAsRead,
  markAllAsRead,
} from "../controllers/notificationControllers.js";

const router = express.Router();

router.get("/", isAuth, getNotifications);
router.put("/read-all", isAuth, markAllAsRead);
router.put("/:id/read", isAuth, markNotificationAsRead);

export default router;
