
import { useState } from "react";
import { Send } from "lucide-react";

export default function ChatInput({
  onSend,
  loading = false
}) {
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (!message.trim() || loading) return;

    onSend(message.trim());
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-slate-950 px-4 pb-5 pt-3">
      <div className="max-w-4xl mx-auto">

        <div className="flex items-end gap-3 p-3 rounded-2xl border border-slate-700 bg-slate-800 focus-within:border-blue-500">

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message AI Assistant..."
            rows={1}
            disabled={loading}
            className="flex-1 resize-none bg-transparent text-white outline-none placeholder:text-slate-500 max-h-40 min-h-10 py-2"
          />

          <button
            onClick={handleSend}
            disabled={!message.trim() || loading}
            className="p-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white transition"
          >
            <Send size={19} />
          </button>

        </div>

        <p className="text-xs text-slate-500 text-center mt-3">
          AI can make mistakes. Verify important information.
        </p>

      </div>
    </div>
  );
}
