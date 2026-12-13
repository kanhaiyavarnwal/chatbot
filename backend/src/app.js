import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import db from "./config/connectDb.js";
import chatRoute from "./routers/chatRouters.js"
import authRoute from "./routers/authRouters.js"
import { globalLimiter } from "./middleware/rateLimiter.js";

dotenv.config();

const PORT = process.env.PORT || 4000;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use((err,req,res,next)=>{
  console.log(err.message)
  res.status(err.statusCode).json({
    success:false,
    message:err.message || "Something went wrong",
    error:err.message
  })
});

// Routes
app.use(globalLimiter)
app.use("/auth",authRoute)
app.use("/chat",chatRoute)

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