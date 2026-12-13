
import {
  Plus,
  MessageSquare,
  Trash2,
  Bot,
  PanelLeftClose
} from "lucide-react";

export default function MessageSidebar({
  conversations = [],
  selectedId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  isOpen,
  onClose
}) {
  return (
    <aside
      className={`${
        isOpen ? "flex" : "hidden"
      } w-72 shrink-0 flex-col bg-slate-900 text-white h-full`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <Bot size={26} className="text-blue-400" />
          <h1 className="text-xl font-bold">
            AI Assistant
          </h1>
        </div>

        {/* <button onClick={onClose}>
          <PanelLeftClose size={20} />
        </button> */}
      </div>

      {/* New Chat */}
      {/* <div className="px-4 mb-5">
        <button
          onClick={onNewChat}
          className="flex items-center justify-center gap-2 w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 transition"
        >
          <Plus size={19} />
          New Chat
        </button>
      </div> */}  

      {/* History */}
      <div className="px-4 mb-3">
        <h2 className="text-xs font-semibold text-slate-400 uppercase">
          Recent conversations
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-2">
        {conversations.length === 0 ? (
          <p className="text-sm text-slate-500 text-center mt-5">
            No conversations yet
          </p>
        ) : (
          conversations.map((chat) => (
            <div
              key={chat._id}
              className={`group flex items-center gap-2 p-3 rounded-lg cursor-pointer transition ${
                selectedId === chat._id
                  ? "bg-slate-700"
                  : "hover:bg-slate-800"
              }`}
            >
              <button
                onClick={() => onSelectChat(chat._id)}
                className="flex items-center gap-2 flex-1 min-w-0 text-left"
              >
                <MessageSquare
                  size={17}
                  className="shrink-0 text-slate-400"
                />:<PanelLeftClose size={20} />

                <span className="text-sm truncate">
                  {chat.title || "New Chat"}
                </span>
              </button>

              {/* <button
                onClick={() => onDeleteChat(chat._id)}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-400 transition"
                title="Delete conversation"
              >
                <Trash2 size={16} />
              </button> */}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700">
        <p className="text-xs text-slate-400 text-center">
          Powered by Gemini AI
        </p>
      </div>
    </aside>
  );
}




