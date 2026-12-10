import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

// Convert MongoDB history into Gemini conversation format
export const generateAIStream = async (messages) => {
  try {
    if (!process.env.GOOGLE_API_KEY) {
      throw new Error("GOOGLE_API_KEY is missing");
    }

    if (!process.env.GEMINI_CHAT_MODEL) {
      throw new Error("GEMINI_CHAT_MODEL is missing");
    }

    const contents = [];

    for (const message of messages) {
      const role =
        message.role === "assistant" ? "model" : "user";

      const previous = contents[contents.length - 1];

      // Merge consecutive messages with the same role.
      // This also handles your existing history containing
      // only user messages.
      if (previous && previous.role === role) {
        previous.parts.push({ text: message.content });
      } else {
        contents.push({
          role,
          parts: [{ text: message.content }]
        });
      }
    }

    console.log("Gemini model:", process.env.GEMINI_CHAT_MODEL);
    console.log(
      "Gemini roles:",
      contents.map(item => item.role)
    );

    const stream = await ai.models.generateContentStream({
      model: process.env.GEMINI_CHAT_MODEL,
      contents,
      config: {
        systemInstruction:
          "You are a helpful AI assistant. Explain concepts clearly and accurately."
      }
    });

    console.log("Gemini stream initialized");
 console.log("stream: ",stream.next)
 console.log("stream: ",stream.throw)
 console.log("stream: ",stream.return)
    return stream;

  } catch (error) {
    console.error("GEMINI SERVICE ERROR:", error.message);
    throw error;
  }
};
