import Conversation from "../models/messageModel.js";
import { generateAIStream } from "../services/aiServices.js";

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

// export const sendMessage = async (req, res) => {
//   let conversation;

//   try {
//     const { message } = req.body;

//     if (typeof message !== "string" || !message.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Valid message is required"
//       });
//     }

//     conversation = await Conversation.findOne({
//       _id: req.params.id,
//       userId: req.userId
//     });

//     if (!conversation) {
//       return res.status(404).json({
//         success: false,
//         message: "Conversation not found"
//       });
//     }

//     // 1. Save user message
//     conversation.messages.push({
//       role: "user",
//       content: message.trim()
//     });

//     // 2. Generate conversation title
//     if (conversation.messages.length === 1) {
//       conversation.title = message.trim().slice(0, 40);
//     }

//     await conversation.save();

//     // 3. Get recent conversation history
//     const history = conversation.messages.slice(-20);

//     // 4. Initialize Gemini stream
//     const stream = await generateAIStream(history);
//   console.log("stream in controller: ",stream)
//     // 5. Start SSE response
//     res.setHeader("Content-Type", "text/event-stream");
//     res.setHeader("Cache-Control", "no-cache, no-transform");
//     res.setHeader("Connection", "keep-alive");

//     res.flushHeaders();

//     let aiResponse = "";
//     let clientDisconnected = false;

//     res.on("close", () => {
//       if (!res.writableEnded) {
//         clientDisconnected = true;
//         console.log("Client disconnected");
//       }
//     });

//     // 6. Receive Gemini chunks
//     for await (const chunk of stream) {
//       const text = chunk.text || "";

//       if (text) {
//         aiResponse += text;

//         // Continue generating even if the client disconnects.
//         if (!clientDisconnected) {
//           res.write(
//             `data: ${JSON.stringify({
//               type: "chunk",
//               text
//             })}\n\n`
//           );
//         }
//       }
//     }

//     // 7. Save assistant response
//     if (aiResponse.trim()) {
//       conversation.messages.push({
//         role: "assistant",
//         content: aiResponse
//       });

//       await conversation.save();

//       console.log("Assistant response saved");
//     }

//     // 8. Send completion event
//     if (!clientDisconnected) {
//       res.write(
//         `data: ${JSON.stringify({
//           type: "done"
//         })}\n\n`
//       );
//     }

//     if (!res.writableEnded) {
//       res.end();
//     }

//   } catch (error) {
//     console.error("SEND MESSAGE ERROR:", error);

//     if (!res.headersSent) {
//       return res.status(500).json({
//         success: false,
//         message: "Failed to send message",
//         error: error.message
//       });
//     }

//     if (!res.writableEnded) {
//       if (!res.destroyed) {
//         res.write(
//           `data: ${JSON.stringify({
//             type: "error",
//             message: "AI generation failed"
//           })}\n\n`
//         );

//         res.end();
//       }
//     }
//   }
// };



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

    // 2. Prepare history WITHOUT saving the new message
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
      }

      return;
    }

    // 7. Save BOTH messages only after successful generation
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

    // Generate title for first conversation message
    if (conversation.messages.length === 2) {
      conversation.title = userMessage.slice(0, 40);
    }

    await conversation.save();

    console.log("User and assistant messages saved successfully");

    // 8. Send completion event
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

    if (res.headersSent) {
      if (!res.destroyed && !res.writableEnded) {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            message: "AI generation failed"
          })}\n\n`
        );

        res.end();
      }
    } else {
      res.status(500).json({
        success: false,
        message: "Failed to generate AI response"
      });
    }
  }
};
