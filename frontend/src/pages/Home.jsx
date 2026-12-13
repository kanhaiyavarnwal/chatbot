import { useEffect, useRef, useState } from "react";
import { Menu,X,LogOut } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/ChatContext";
import MessageSidebar from "../components/MessageSidebar";
import ChatWindow from "../components/ChatWindow";
import ChatInput from "../components/ChatInput";
import api from "../services/chatApi";

export default function Home() {
  const navigate = useNavigate();
  const { conversationId } = useParams();
    const { logout } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(conversationId || null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Avoid fetching a newly created conversation again
  const skipNextRouteLoad = useRef(false);

  // 1. GET ALL CONVERSATIONS
  const fetchConversations = async () => {
    try {
      const response = await api.get("/chat/getConversations");

      setConversations(response.data.conversations || []);
    } catch (error) {
      console.error("Fetch conversations:", error);

      toast.error(
        error.response?.data?.message ||
        "Failed to load conversations"
      );
    }
  };

  // 2. FETCH SINGLE CONVERSATION
  const fetchConversation = async (id) => {
    try {
      setSelectedId(id);
      setMessages([]);

      const response = await api.get(
        `/chat/conversations/${id}`
      );

      const conversation =
        response.data.conversation || response.data;

      setMessages(
        response.data.messages ||
        conversation.messages ||
        []
      );

    } catch (error) {
      console.error("Get conversation:", error);

      toast.error(
        error.response?.data?.message ||
        "Failed to load conversation"
      );

      // Invalid or deleted conversation
      setSelectedId(null);
      setMessages([]);
      navigate("/dashboard", { replace: true });
    }
  };

  // 3. SELECT CHAT FROM SIDEBAR
  const handleSelectChat = (id) => {
    if (id === conversationId) return;

    navigate(`/chat/${id}`);
  };

  // 4. LOAD CONVERSATION WHEN URL CHANGES
  useEffect(() => {
    if (!conversationId) {
      setSelectedId(null);
      setMessages([]);
      return;
    }

    // Skip fetching after creating a conversation
    if (skipNextRouteLoad.current) {
      skipNextRouteLoad.current = false;
      return;
    }

    fetchConversation(conversationId);

  }, [conversationId]);

  // 5. LOAD SIDEBAR CONVERSATIONS
  useEffect(() => {
    fetchConversations();
  }, []);

  // 6. SEND MESSAGE WITH AUTOMATIC CONVERSATION CREATION


const handleSend = async (message) => {
  if (!message?.trim() || loading) return;

  setLoading(true);

  let activeConversationId = selectedId;

  try {
    // STEP 1: Create conversation if it doesn't exist
    if (!activeConversationId) {
      const createResponse = await api.post(
        "/chat/createConversations"
      );

      const conversation =
        createResponse.data.conversation ||
        createResponse.data;

      if (!conversation?._id) {
        throw new Error("Conversation creation failed");
      }

      activeConversationId = conversation._id;

      setConversations((prev) => [
        conversation,
        ...prev.filter(
          (chat) => chat._id !== activeConversationId
        ),
      ]);

      setSelectedId(activeConversationId);
      skipNextRouteLoad.current = true;
      navigate(`chat/${activeConversationId}`);
    }

    // STEP 2: Display user and assistant messages
    setMessages((prev) => [
      ...prev,
      { role: "user", content: message },
      { role: "assistant", content: "" },
    ]);

    // STEP 3: Start streaming API
    const token = localStorage.getItem("token");
    const baseURL = api.defaults.baseURL.replace(/\/$/, "");

    const response = await fetch(
      `${baseURL}/chat/conversations/${activeConversationId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      }
    );

    // HTTP ERROR HANDLER
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      const error = new Error(
        errorData.message || "Failed to get AI response"
      );

      error.code = errorData.code || "HTTP_ERROR";
      error.status = response.status;

      throw error;
    }

    if (!response.body) {
      throw new Error("Streaming is not supported");
    }

    // STEP 4: Read streaming response
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let completed = false;

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";

      for (const event of events) {
        const dataLine = event
          .split(/\r?\n/)
          .find((line) => line.startsWith("data:"));

        if (!dataLine) continue;

        const data = JSON.parse(dataLine.slice(5).trim());

        // STEP 5: Append chunks
        if (data.type === "chunk") {
          setMessages((prev) => {
            const updated = [...prev];
            const lastIndex = updated.length - 1;

            if (lastIndex < 0) return prev;

            updated[lastIndex] = {
              ...updated[lastIndex],
              content:
                updated[lastIndex].content + data.text,
            };

            return updated;
          });
        }

        // STREAM ERROR HANDLER
        if (data.type === "error") {
          const error = new Error(
            data.message || "AI streaming failed"
          );

          error.code = data.code || "STREAM_ERROR";

          throw error;
        }

        // STEP 7: Completion
        if (data.type === "done") {
          completed = true;
        }
      }
    }

    if (!completed) {
      throw new Error("AI stream ended unexpectedly");
    }

    await fetchConversations();

  } catch (error) {
    console.error("AI CHAT ERROR:", {
      message: error.message,
      code: error.code,
      status: error.status,
    });

    // ERROR CLASSIFICATION
    let errorMessage = error.message;

    if (!navigator.onLine) {
      errorMessage = "No internet connection. Please check your network.";
    } else if (error.name === "TypeError") {
      errorMessage = "Unable to connect to AI service. Please try again.";
    } else {
      errorMessage =
        error.message || "Failed to get AI response";
    }

    // Remove incomplete optimistic messages
    setMessages((prev) => prev.slice(0, -2));

    toast.error(errorMessage);

  } finally {
    setLoading(false);
  }
};


  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">

      {/* SIDEBAR */}
      <MessageSidebar
        conversations={conversations}
        selectedId={selectedId}
        onSelectChat={handleSelectChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* CHAT SECTION */}
      <div className="flex flex-1 min-w-0 flex-col">

        {/* HEADER */}
        <header className="flex items-center gap-3 border-b border-slate-800 p-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-300 hover:text-white"
          >
            {sidebarOpen ? (
              <X size={22} />
              ) : (
             <Menu size={22} />
            )}
            {/* <Menu size={22} /> */}
          </button>

          <h2 className="font-semibold text-white">
            AI Chat Assistant
          </h2>
           <button
    onClick={logout}
    className="ml-auto flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
  >
    <LogOut size={18} />
    <span>Logout</span>
  </button>

        </header>

        {/* CHAT WINDOW */}
        <ChatWindow
          messages={messages}
          loading={loading}
        />

        {/* CHAT INPUT */}
        <ChatInput
          onSend={handleSend}
          loading={loading}
        />

      </div>
    </div>
  );
}



