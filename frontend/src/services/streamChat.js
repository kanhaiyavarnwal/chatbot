export const streamChat = async ({
  conversationId,
  message,
  onChunk,
  onDone,
  onError
}) => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://localhost:5000/api/conversations/${conversationId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message })
      }
    );

    if (!response.ok) {
      throw new Error("Failed to send message");
    }

    if (!response.body) {
      throw new Error("Streaming is not supported");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");

      buffer = events.pop() || "";

      for (const event of events) {
        const line = event
          .split("\n")
          .find((line) => line.startsWith("data: "));

        if (!line) continue;

        const data = JSON.parse(line.slice(6));

        if (data.type === "chunk") {
          onChunk(data.text);
        }

        if (data.type === "done") {
          onDone();
        }

        if (data.type === "error") {
          throw new Error(data.message);
        }
      }
    }

    if (buffer.trim()) {
      const line = buffer
        .split("\n")
        .find((item) => item.startsWith("data: "));

      if (line) {
        const data = JSON.parse(line.slice(6));

        if (data.type === "chunk") onChunk(data.text);
        if (data.type === "done") onDone();
        if (data.type === "error") throw new Error(data.message);
      }
    }
  } catch (error) {
    onError(error.message);
  }
};