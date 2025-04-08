import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { chatService, Message as ApiMessage } from "@/api/chat";
import { useAuth } from "@/lib/contexts/AuthContext";
import { toast } from "sonner";

interface Message extends ApiMessage {
  timestamp: string;
}

export function ChatWidget() {
  const { isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadMessages();
    }
  }, [isOpen, isAuthenticated]);

  const loadMessages = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await chatService.listMessages(token);
      console.log("Messages response:", response);

      if (response?.data?.chats) {
        setMessages(
          response.data.chats.map((msg) => ({
            ...msg,
            timestamp: new Date(msg.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }))
        );
      }
    } catch (error) {
      console.error("Failed to load messages:", error);
      toast.error("Failed to load messages");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!inputValue.trim() || !token) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      query_message: inputValue,
      role: "user",
      created_at: new Date().toISOString(),
      user_id: "current", // This will be overwritten by the API response
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages([...messages, userMessage]);
    setInputValue("");
    setIsTyping(true);

    try {
      const response = await chatService.sendMessage(inputValue, token);
      const aiMessage: Message = {
        ...response,
        timestamp: new Date(response.created_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setIsTyping(false);
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Failed to send message:", error);
      toast.error("Failed to send message");
      setIsTyping(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-4 right-4 w-16 h-16",
          "bg-blue-500 hover:bg-blue-600 transition-all duration-500",
          "flex items-center justify-center shadow-lg cursor-pointer",
          "rounded-full hover:scale-110"
        )}
      >
        <img src="/hauska-white.svg" alt="Chat" className="w-9 h-9" />
      </button>
    );
  }

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 w-[420px] h-[600px]",
        "bg-background rounded-lg shadow-xl border flex flex-col",
        "animate-in slide-in-from-bottom-8 duration-500"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <img
            src="/hauska-dark.svg"
            alt="Hauska Design API"
            className="w-9 h-9 dark:hidden"
          />
          <img
            src="/hauska-white.svg"
            alt="Hauska Design API"
            className="w-9 h-9 hidden dark:block"
          />
          <div>
            <h3 className="font-semibold">Hauska Design Assistant</h3>
            <p className="text-xs text-muted-foreground">Powered by ChatGPT</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="p-2 hover:bg-accent rounded-sm transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-muted-foreground">
            <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center">
              <img
                src="/hauska-dark.svg"
                alt="Hauska"
                className="w-10 h-10 dark:hidden"
              />
              <img
                src="/hauska-white.svg"
                alt="Hauska"
                className="w-10 h-10 hidden dark:block"
              />
            </div>
            <div className="max-w-[320px]">
              <p className="font-medium mb-1">
                Welcome to Hauska Design Assistant!
              </p>
              <p className="text-sm">
                Ask me anything about design transformations.
              </p>
            </div>
          </div>
        )}

        {messages.map((message) => {
          return (
            <div key={message.id}>
              <div className={cn("flex justify-end ")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl p-3 bg-blue-500 text-white rounded-br-sm"
                  )}
                >
                  <p className="text-sm">{message.query_message}</p>
                  <span className="text-xs opacity-70 mt-1 block">
                    {message.timestamp}
                  </span>
                </div>
              </div>
              <div className={cn("flex justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl p-3 bg-slate-100 dark:bg-slate-800 rounded-bl-sm"
                  )}
                >
                  <p className="text-sm">{message.response_message}</p>
                  <span className="text-xs opacity-70 mt-1 block">
                    {message.timestamp}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        {isTyping && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl p-3 bg-slate-100 dark:bg-slate-800 rounded-bl-sm">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-200" />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-400" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            className="w-full px-4 py-3 rounded-full border focus:outline-none focus:ring-2 focus:ring-blue-500 bg-background"
          />
          <button
            type="submit"
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2",
              "w-8 h-8 rounded-full bg-blue-500 text-white",
              "flex items-center justify-center",
              "hover:bg-blue-600 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              inputValue.trim() === "" && "opacity-50 cursor-not-allowed"
            )}
            disabled={inputValue.trim() === ""}
          >
            <svg
              className="w-4 h-4 transform rotate-90"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
