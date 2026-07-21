import express from "express";
import { isAuth } from "../middleware/isAuth.js";
import {
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
} from "../controllers/chatControllers.js";

const router = express.Router();

router.get("/conversations", isAuth, getConversations);
router.post("/conversation", isAuth, getOrCreateConversation);
router.get("/messages/:conversationId", isAuth, getMessages);
router.post("/send", isAuth, sendMessage);

export default router;
