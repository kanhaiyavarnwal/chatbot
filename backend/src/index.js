import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import db from "./config/connectDb.js";
import chatRoute from "./routers/chatRouters.js"
import authRoute from "./routers/authRouters.js"

dotenv.config();

const PORT = process.env.PORT || 4000;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth",authRoute)
app.use("/api/chat",chatRoute)

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Chatbot API is running 🚀",
  });
});

// Database connection → Start server
db()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err.message);
  });