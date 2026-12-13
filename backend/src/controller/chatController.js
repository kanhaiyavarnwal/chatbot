import Conversation from "../models/messageModel.js";
import { generateAIStream } from "../services/aiServices.js";
import { handleAIError } from "../services/aiErrorHandler.js";
// Create new conversation
export const createConversation = async (req, res) => {
  try {
    const conversation = await Conversation.create({
      userId: req.userId,
      title: "New Chat",
      messages: []
    });

     
    res.status(201).json({
      success: true,
      conversation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not create conversation"
    });
  }
};

// Get all conversations
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      userId: req.userId
    })
      .select("title updatedAt")
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      conversations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not fetch conversations"
    });
  }
};

// Get one conversation with messages
export const getConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    res.json({
      success: true,
      conversation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not fetch conversation"
    });
  }
};




export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const userMessage = message?.trim();

    if (typeof message !== "string" || !userMessage) {
      return res.status(400).json({
        success: false,
        message: "Valid message is required"
      });
    }

    // 1. Find conversation
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    // 2. Prepare history
    const history = [
      ...conversation.messages.slice(-19),
      {
        role: "user",
        content: userMessage
      }
    ];

    // 3. Initialize Gemini stream
    const stream = await generateAIStream(history);

    // 4. Initialize SSE
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    res.flushHeaders();

    let aiResponse = "";
    let clientDisconnected = false;

    res.on("close", () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
        console.log("Client disconnected");
      }
    });

    // 5. Collect AI response
    for await (const chunk of stream) {
      const text = chunk.text || "";

      if (text) {
        aiResponse += text;

        if (!clientDisconnected) {
          res.write(
            `data: ${JSON.stringify({
              type: "chunk",
              text
            })}\n\n`
          );
        }
      }
    }

    // 6. Validate AI response
    if (!aiResponse.trim()) {
      if (!clientDisconnected) {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            message: "AI returned an empty response"
          })}\n\n`
        );

        res.end();
      }

      return;
    }

    // 7. Save messages after successful generation
    conversation.messages.push(
      {
        role: "user",
        content: userMessage
      },
      {
        role: "assistant",
        content: aiResponse
      }
    );

    if (conversation.messages.length === 2) {
      conversation.title = userMessage.slice(0, 40);
    }

    conversation.expiresAt = new Date(
      Date.now() + 15 * 24 * 60 * 60 * 1000
    );

    await conversation.save();

    console.log("User and assistant messages saved successfully");

    // 8. Completion event
    if (!clientDisconnected) {
      res.write(
        `data: ${JSON.stringify({
          type: "done"
        })}\n\n`
      );

      res.end();
    }

  } catch (error) {
    console.error("SEND MESSAGE ERROR:", error);

    // Centralized AI error handler
    const aiError = handleAIError(error);

    if (res.headersSent) {
      if (!res.destroyed && !res.writableEnded) {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            message: aiError.message,
            code: aiError.code
          })}\n\n`
        );

        res.end();
      }
    } else {
      res.status(aiError.statusCode).json({
        success: false,
        message: aiError.message,
        code: aiError.code
      });
    }
  }
};
