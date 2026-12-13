
import { Bot, User, LoaderCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ChatWindow({
  messages = [],
  loading = false
}) {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-4 md:p-8">

      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center">
          <div className="bg-blue-600/20 p-5 rounded-2xl mb-5 animate-bounce">
            <Bot size={42} className="text-blue-400" />
          </div>

          <h1 className="text-3xl font-bold text-white mb-3">
            How can I help you?
          </h1>

          <p className="text-slate-400">
            Ask me anything. I'm here to help.
          </p>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-7">

          {messages.map((message, index) => {
            const isUser = message.role === "user";

            return (
              <div
                key={message._id || index}
                className={`flex gap-3 ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!isUser && (
                  <div className="w-9 h-9 shrink-0 rounded-full bg-blue-600/20 flex items-center justify-center">
                    <Bot size={20} className="text-blue-400" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 ${
                    isUser
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-100"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  ) : message.content ? (
                    <div className="prose prose-invert prose-sm max-w-none break-words">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : loading ? (
                    <LoaderCircle
                      size={20}
                      className="animate-spin text-blue-400"
                    />
                  ) : null}
                </div>

                {isUser && (
                  <div className="w-9 h-9 shrink-0 rounded-full bg-slate-700 flex items-center justify-center">
                    <User size={19} />
                  </div>
                )}
              </div>
            );
          })}

          {loading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex items-center gap-3 text-slate-400 text-sm">
              <Bot size={20} />
              AI is thinking...
            </div>
          )}

        </div>
      )}
    </div>
  );
}
