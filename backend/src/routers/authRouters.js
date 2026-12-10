
import express from "express";
import { register, login, profile, } from "../controller/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", register);
router.post("/login", login);
router.get("/profile",authMiddleware, profile);

export default router;