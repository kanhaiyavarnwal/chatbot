import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      default: "New Chat"
    },
    messages: [messageSchema],
    
     expiresAt: {
  type: Date,
  default: () => new Date(
    Date.now() + 15 * 24 * 60 * 60*   1000
  )
  },
   
},

  { timestamps: true }
);

conversationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

 const Conversation= mongoose.model(
  "Conversation",
  conversationSchema
);
export default Conversation;