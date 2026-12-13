import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createConversation,
  getConversations,
  getConversation,
  sendMessage
} from "../controller/chatController.js";
import { chatLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/createConversations", createConversation);

router.get("/getConversations", getConversations);

router.get("/conversations/:id", getConversation);

router.post("/conversations/:id",chatLimiter, sendMessage);

export default router;