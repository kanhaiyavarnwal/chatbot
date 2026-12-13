
import express from "express";

import { register, login } from "../controller/authController.js";
import { authLimiter } from "../middleware/rateLimiter.js";


const router = express.Router();
router.use(authLimiter)
router.post("/signup", register);
router.post("/login", login);

// 
export default router;