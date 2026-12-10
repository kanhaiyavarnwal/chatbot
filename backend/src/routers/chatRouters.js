import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createConversation,
  getConversations,
  getConversation,
  sendMessage
} from "../controller/chatController.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/createConversations", createConversation);

router.get("/getConversations", getConversations);

router.get("/conversations/:id", getConversation);

router.post("/conversations/:id", sendMessage);

export default router;