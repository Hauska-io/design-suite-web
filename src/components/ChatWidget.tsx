import { useState, useEffect, useCallback, useRef, useMemo, memo } from "react";
import {
  Minimize2,
  Maximize2,
  Copy,
  Paperclip,
  Trash2,
  MinusIcon,
  SendHorizonal,
  X as XIcon,
  FileText,
  FileJson,
  File,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { chatService } from "@/api/chat";
import { useAuth } from "@/lib/contexts/AuthContext";
import { toast } from "sonner";
import { Message as ApiMessage } from "@/api/types/chat.types";
import { MarkdownMessage } from "./MarkdownMessage";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { RiResetLeftLine } from "react-icons/ri";

interface Message extends ApiMessage {
  timestamp: string;
  status?: "sending" | "sent" | "error";
  tempId?: string;
}

interface FilePreview {
  file: File;
  previewUrl: string;
  type: string;
}

// Define proper types for the components
interface ChatInputProps {
  inputValue: string;
  setInputValue: (value: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  adjustTextareaHeight: (
    target: HTMLTextAreaElement | null,
    reset?: boolean
  ) => void;
  handleFileButtonClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  selectedFiles: FilePreview[];
  renderFilePreview: () => React.ReactNode;
  isFullscreen: boolean;
}

interface MessageListProps {
  messages: Message[];
  pendingMessages: Set<string>;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  isFullscreen: boolean;
  loadingMoreMessages?: boolean;
  hasMoreMessages: boolean;
  totalMessagesCount: number;
  displayedMessagesCount: number;
}

// Create a separate TextInput component
const ChatInput = memo(
  ({
    inputValue,
    setInputValue,
    handleSubmit,
    textareaRef,
    adjustTextareaHeight,
    handleFileButtonClick,
    fileInputRef,
    handleFileChange,
    selectedFiles,
    renderFilePreview,
    isFullscreen,
  }: ChatInputProps) => {
    return (
      <form
        onSubmit={handleSubmit}
        className={cn("border-t p-2 sm:p-4 order-3", isFullscreen && "md:px-6")}
      >
        <div className={cn("relative", isFullscreen && "max-w-4xl mx-auto")}>
          <div className="flex flex-col gap-2 items-center bg-slate-100 dark:bg-black/15 rounded-2xl px-2 sm:px-3 py-2">
            {renderFilePreview()}
            <div className="w-full h-fit p-1 sm:pt-1.5 pb-0">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask anything about design..."
                rows={1}
                onInput={(e) =>
                  adjustTextareaHeight(e.target as HTMLTextAreaElement)
                }
                className="w-full border-0 bg-transparent resize-none overflow-auto focus:ring-0 focus:outline-none max-h-[360px] text-base leading-relaxed -mb-1"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
              />
            </div>
            <div className="flex items-center justify-between pb-1 w-full">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
                multiple
                accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.xls,.xlsx,.txt,.js,.html,.css,.json"
              />
              <button
                type="button"
                onClick={handleFileButtonClick}
                className={cn(
                  "flex-shrink-0 p-1.5 text-slate-500 border rounded-md dark:text-slate-400",
                  "hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                )}
                aria-label="Upload files"
              >
                <Paperclip className="w-5 h-5 opacity-75" />
              </button>

              <button
                type="submit"
                disabled={!inputValue.trim() && selectedFiles.length === 0}
                className={cn(
                  "flex-shrink-0 rounded-full p-1.5 bg-blue-500 text-white",
                  "hover:bg-blue-600 transition-colors",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                <SendHorizonal className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </form>
    );
  }
);
ChatInput.displayName = "ChatInput";

// Create a separate MessageList component
const MessageList = memo(
  ({
    messages,
    pendingMessages,
    messagesEndRef,
    isFullscreen,
    isTyping,
    handleCopyMessage,
    loadingMoreMessages,
    hasMoreMessages,
    totalMessagesCount,
    displayedMessagesCount,
  }: MessageListProps & {
    isTyping: boolean;
    handleCopyMessage: (message: string) => void;
    hasMoreMessages: boolean;
    totalMessagesCount: number;
    displayedMessagesCount: number;
  }) => {
    return (
      <div
        className={cn("space-y-4 px-2", isFullscreen && "max-w-4xl mx-auto")}
      >
        {loadingMoreMessages && (
          <div className="flex justify-center py-2">
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-200" />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-400" />
              </div>
              <span className="text-xs text-muted-foreground mt-1">
                Loading earlier messages...
              </span>
            </div>
          </div>
        )}

        {hasMoreMessages && !loadingMoreMessages && (
          <div className="flex justify-center">
            <div className="text-xs text-muted-foreground px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800">
              Showing {displayedMessagesCount} of {totalMessagesCount} messages
            </div>
          </div>
        )}

        {messages.length === 0 && !loadingMoreMessages && (
          <div className="flex flex-1 mt-32 flex-col items-center justify-center text-center space-y-4 text-muted-foreground">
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

        {[...messages]
          .sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime()
          )
          .map((message) => {
            const isPending =
              message.tempId && pendingMessages.has(message.tempId);
            const isError = message.status === "error";

            return (
              <div key={message.id || message.tempId}>
                {message.query_message && (
                  <div
                    className={cn(
                      "flex justify-end items-end flex-col group w-full"
                    )}
                  >
                    <div className="relative max-w-full">
                      <div
                        className={cn(
                          "rounded-2xl px-4 pb-2 pt-1",
                          isPending
                            ? "bg-black/20"
                            : isError
                            ? "bg-red-500"
                            : "bg-gray-900 dark:bg-black/20",
                          "text-white rounded-br-sm max-w-full break-words",
                          isPending && "animate-pulse"
                        )}
                      >
                        <MarkdownMessage
                          content={message.query_message}
                          className="text-white"
                          fromUser={true}
                        />
                        <span className="text-xs text-end opacity-70 block mb-1 -mt-1">
                          {isPending && " • Sending..."}
                          {isError && " • Failed to send"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-0 my-1 sm:my-2">
                      <span className="text-[10px] sm:text-xs opacity-35 block text-end mr-1 sm:mr-2">
                        {message.timestamp}
                      </span>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() =>
                              toast.warning(
                                "Delete message not implemented yet"
                              )
                            }
                            className="p-1 sm:p-1.5 rounded-sm bg-transparent hover:dark:bg-slate-700"
                            aria-label="Delete message"
                          >
                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 opacity-50" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          className="w-auto px-3 py-1.5"
                          side="bottom"
                        >
                          Delete Response
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() =>
                              message.query_message &&
                              handleCopyMessage(message.query_message)
                            }
                            className="p-1 sm:p-1.5 rounded-sm bg-transparent hover:dark:bg-slate-700"
                            aria-label="Copy message"
                          >
                            <Copy className="w-3 h-3 sm:w-4 sm:h-4 opacity-50" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          className="w-auto px-3 py-1.5"
                          side="bottom"
                        >
                          Copy Response
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                )}

                {message.response_message && (
                  <div
                    className={cn(
                      "flex justify-start mt-2 group flex-col w-full"
                    )}
                  >
                    <div className="relative max-w-[100%]">
                      <div
                        className={cn(
                          "w-full rounded-2xl px-4 py-3 bg-slate-100 dark:bg-slate-600 rounded-bl-sm break-words"
                        )}
                      >
                        <MarkdownMessage
                          content={message.response_message}
                          fromUser={false}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-0 mt-1 sm:mt-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() =>
                              message.response_message &&
                              handleCopyMessage(message.response_message)
                            }
                            className="p-1 sm:p-1.5 rounded-sm bg-transparent hover:dark:bg-slate-700"
                            aria-label="Copy message"
                          >
                            <Copy className="w-3 h-3 sm:w-4 sm:h-4 opacity-50" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          className="w-auto px-3 py-1.5"
                          side="bottom"
                        >
                          Copy Response
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() =>
                              toast.warning(
                                "Delete response not implemented yet"
                              )
                            }
                            className="p-1 sm:p-1.5 rounded-sm bg-transparent hover:dark:bg-slate-700"
                            aria-label="Copy message"
                          >
                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 opacity-50" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          className="w-auto px-3 py-1.5"
                          side="bottom"
                        >
                          Delete Response
                        </TooltipContent>
                      </Tooltip>
                      <span className="text-[10px] sm:text-xs opacity-35 block text-start ml-1 sm:ml-2">
                        {message.timestamp}
                      </span>
                    </div>
                  </div>
                )}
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
        <div ref={messagesEndRef} />
      </div>
    );
  }
);
MessageList.displayName = "MessageList";

export function ChatWidget() {
  const { isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [displayedMessages, setDisplayedMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [pendingMessages, setPendingMessages] = useState<Set<string>>(
    new Set()
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<FilePreview[]>([]);
  const [, setIsPreviewMode] = useState(false);
  // Track if this is first load or a reopen
  const [isFirstOpen, setIsFirstOpen] = useState(true);
  // Store scroll position
  const [storedScrollPosition, setStoredScrollPosition] = useState(0);

  // Pagination states
  const [page, setPage] = useState(1);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
  // Using 10 messages per page for optimal performance
  const messagesPerPage = 10;

  // Flag to prevent auto-scroll when loading older messages
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(true);

  const scrollToBottom = () => {
    if (shouldScrollToBottom && messagesEndRef.current) {
      // First scroll attempt
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });

      // Additional scrolls with timeouts to ensure it reaches the bottom
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
      }, 300);
    }
  };

  // Save scroll position when closing the chat
  const handleClose = () => {
    // Save current scroll position before closing
    if (messagesContainerRef.current) {
      setStoredScrollPosition(messagesContainerRef.current.scrollTop);
    }
    setIsOpen(false);
  };

  // Handle opening the chat
  const handleOpen = () => {
    setIsOpen(true);
    // Mark that the chat has been opened at least once
    if (isFirstOpen) {
      setIsFirstOpen(false);
      setShouldScrollToBottom(true); // Scroll to bottom on first open
    } else {
      setShouldScrollToBottom(false); // Don't auto-scroll on reopen
    }
  };

  // Restore scroll position after reopening
  useEffect(() => {
    if (
      isOpen &&
      !isFirstOpen &&
      messagesContainerRef.current &&
      storedScrollPosition > 0
    ) {
      // Small timeout to ensure the messages are rendered
      setTimeout(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = storedScrollPosition;
        }
      }, 100);
    }
  }, [isOpen, isFirstOpen, storedScrollPosition]);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadMessages();
    }
  }, [isOpen, isAuthenticated]);

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    // But only if this is the first open or we're actively chatting
    if (isOpen && displayedMessages.length > 0 && shouldScrollToBottom) {
      scrollToBottom();
    }
  }, [displayedMessages, isOpen]);

  // Also scroll to bottom when chat is initially opened
  useEffect(() => {
    if (isOpen && isFirstOpen) {
      scrollToBottom();
    }
  }, [isOpen, isFirstOpen]);

  // Set up scroll listener to detect when user scrolls to top
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      // If user scrolls near the top (with a small threshold)
      if (
        container.scrollTop < 100 &&
        hasMoreMessages &&
        !loadingMoreMessages
      ) {
        // Record the scroll position and scroll height before loading more messages
        const scrollHeightBeforeLoad = container.scrollHeight;
        const scrollPositionBeforeLoad = container.scrollTop;

        // Load more messages
        loadMoreMessages();

        // After loading more messages, maintain the relative scroll position
        const repositionScroll = () => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            const heightDifference = newScrollHeight - scrollHeightBeforeLoad;
            container.scrollTop = scrollPositionBeforeLoad + heightDifference;
          }
        };

        // Use MutationObserver to detect when messages are added
        const observer = new MutationObserver(() => {
          repositionScroll();
          observer.disconnect();
        });

        observer.observe(container, { childList: true, subtree: true });

        // Fallback in case MutationObserver doesn't fire
        setTimeout(repositionScroll, 300);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [messagesContainerRef, hasMoreMessages, loadingMoreMessages]);

  // Update displayed messages when messages change or pagination happens
  useEffect(() => {
    if (messages.length === 0) {
      setDisplayedMessages([]);
      setHasMoreMessages(false);
      return;
    }

    // Sort messages by creation time for proper chronological display (oldest first)
    const sortedMessages = [...messages].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    // Calculate if we have more messages to load
    const totalMessages = sortedMessages.length;
    const totalDisplayed = page * messagesPerPage;
    setHasMoreMessages(totalMessages > totalDisplayed);

    // Get the messages for the current display
    // For pagination, we want to show the most recent messages first (at the bottom)
    // So we get the last 'page * messagesPerPage' messages
    const startIndex = Math.max(0, totalMessages - totalDisplayed);
    const messagesToDisplay = sortedMessages.slice(startIndex);

    setDisplayedMessages(messagesToDisplay);
  }, [messages, page, messagesPerPage]);

  const loadMessages = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      setLoadingMoreMessages(true);
      const response = await chatService.listMessages(token);

      if (response?.data?.chats) {
        const formattedMessages = response.data.chats.map((msg) => ({
          ...msg,
          timestamp: new Date(msg.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: "sent" as const,
        }));

        setMessages(formattedMessages);
        setPage(1); // Reset to page 1 when loading all messages

        // Only auto-scroll on first open, not on reopen
        setShouldScrollToBottom(isFirstOpen);
      }
      setLoadingMoreMessages(false);
    } catch (error) {
      console.error("Failed to load messages:", error);
      toast.error("Failed to load messages");
      setLoadingMoreMessages(false);
    }
  };

  const loadMoreMessages = () => {
    // Only load more if we have more messages to show
    if (!hasMoreMessages) return;

    setLoadingMoreMessages(true);
    // Disable auto-scrolling when loading older messages
    setShouldScrollToBottom(false);

    // Simulate loading delay for better UX
    setTimeout(() => {
      setPage((prevPage) => prevPage + 1);
      setLoadingMoreMessages(false);
    }, 500);
  };

  const updateMessageStatus = useCallback(
    (tempId: string, status: Message["status"]) => {
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg.tempId === tempId ? { ...msg, status } : msg
        )
      );
    },
    []
  );

  // Function to adjust textarea height
  const adjustTextareaHeight = useCallback(
    (target: HTMLTextAreaElement | null, reset = false) => {
      if (!target) return;

      if (reset) {
        // Reset to default height
        target.style.height = "26px";
        return;
      }

      // Adjust height based on content
      target.style.height = "";
      const newHeight = Math.min(target.scrollHeight, 15 * 24); // 15 lines max
      target.style.height = `${newHeight}px`;
    },
    []
  );

  // Function to reset textarea and clear file attachments
  const resetTextarea = useCallback(() => {
    setInputValue("");
    adjustTextareaHeight(textareaRef.current, true);

    // Clear file attachments
    selectedFiles.forEach((file) => {
      if (file.previewUrl) {
        URL.revokeObjectURL(file.previewUrl);
      }
    });
    setSelectedFiles([]);
    setIsPreviewMode(false);
  }, [adjustTextareaHeight, selectedFiles]);

  const handleCopyMessage = (message: string) => {
    navigator.clipboard
      .writeText(message)
      .then(() => {
        toast.success("Copied to clipboard");
      })
      .catch(() => {
        toast.error("Failed to copy to clipboard");
      });
  };

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles: FilePreview[] = Array.from(files).map((file) => {
      let type = "file";
      if (file.type.startsWith("image/")) {
        type = "image";
      } else if (file.type === "application/json") {
        type = "json";
      } else if (
        file.type === "text/plain" ||
        file.type === "text/markdown" ||
        file.type.includes("document")
      ) {
        type = "document";
      }

      return {
        file,
        previewUrl: URL.createObjectURL(file),
        type,
      };
    });

    setSelectedFiles((prev) => [...prev, ...newFiles]);
    setIsPreviewMode(true);

    // Reset the file input value to allow re-selection of the same file
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => {
      const newFiles = [...prev];
      if (prev[index].previewUrl) {
        URL.revokeObjectURL(prev[index].previewUrl);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });

    if (selectedFiles.length === 1) {
      setIsPreviewMode(false);
    }
  };

  const renderFilePreview = () => {
    return (
      <div
        className={cn(
          "flex gap-2 mt-1 w-full pt-1",
          selectedFiles.length > 0
            ? "overflow-x-auto pb-0 max-w-full"
            : "hidden"
        )}
      >
        {selectedFiles.slice(0, 5).map((file, index) => (
          <div
            key={file.previewUrl}
            className="group relative bg-white dark:bg-card p-2 px-2.5 rounded-md flex items-center gap-2 flex-shrink-0"
          >
            {file.type === "image" ? (
              <img
                src={file.previewUrl}
                alt={file.file.name}
                className="w-7 h-7 object-cover rounded"
              />
            ) : file.type === "json" ? (
              <FileJson className="w-7 h-7 text-blue-500" />
            ) : file.type === "document" ? (
              <FileText className="w-7 h-7 text-blue-500" />
            ) : (
              <File className="w-7 h-7 text-blue-500" />
            )}
            <span className="text-sm max-w-[120px] truncate">
              {file.file.name}
            </span>
            <button
              onClick={() => removeFile(index)}
              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
            >
              <XIcon className="w-3 h-3" />
            </button>
          </div>
        ))}
        {selectedFiles.length > 5 && (
          <div className="flex-shrink-0 bg-slate-100 dark:bg-slate-800 p-2 rounded-md flex items-center">
            <span className="text-xs">+{selectedFiles.length - 5} more</span>
          </div>
        )}
      </div>
    );
  };

  // Create memoized MessageList component to prevent unnecessary re-renders
  const messageList = useMemo(() => {
    return (
      <MessageList
        messages={displayedMessages}
        pendingMessages={pendingMessages}
        messagesEndRef={messagesEndRef}
        isFullscreen={isFullscreen}
        isTyping={isTyping}
        handleCopyMessage={handleCopyMessage}
        loadingMoreMessages={loadingMoreMessages}
        hasMoreMessages={hasMoreMessages}
        totalMessagesCount={messages.length}
        displayedMessagesCount={displayedMessages.length}
      />
    );
  }, [
    displayedMessages,
    pendingMessages,
    isFullscreen,
    isTyping,
    loadingMoreMessages,
    hasMoreMessages,
    messages,
    displayedMessages.length,
  ]);

  // Add new message to messages array
  const addMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
    // When adding new messages, we want to auto-scroll to bottom
    setShouldScrollToBottom(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if ((!inputValue.trim() && selectedFiles.length === 0) || !token) return;

    const tempId = Date.now().toString();
    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    // Add user message with pending status
    const userMessage: Message = {
      id: tempId,
      tempId,
      query_message: inputValue,
      role: "user",
      created_at: new Date().toISOString(),
      user_id: "current",
      timestamp,
      status: "sending",
    };

    addMessage(userMessage);
    setPendingMessages((prev) => new Set(prev).add(tempId));
    resetTextarea(); // This now clears both the textarea and file attachments
    setIsTyping(true);

    try {
      // Currently the API may not support file uploads, so we'll just send the message
      // In a real implementation, you would include the files in the API call
      const response = await chatService.sendMessage(inputValue, token);

      // Update user message status to sent
      updateMessageStatus(tempId, "sent");
      setPendingMessages((prev) => {
        const newSet = new Set(prev);
        newSet.delete(tempId);
        return newSet;
      });

      // Add AI response if it exists
      if (response && response.data) {
        const aiMessage: Message = {
          id: Date.now().toString(),
          query_message: "",
          response_message:
            response.data.response || "Sorry, I couldn't process your request.",
          role: "assistant",
          created_at: new Date().toISOString(),
          user_id: "assistant",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: "sent",
        };

        addMessage(aiMessage);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      updateMessageStatus(tempId, "error");
      setPendingMessages((prev) => {
        const newSet = new Set(prev);
        newSet.delete(tempId);
        return newSet;
      });
      toast.error("Failed to send message");
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        id="chat-widget"
        onClick={handleOpen}
        className={cn(
          "fixed bottom-[5.75rem] right-4 w-16 h-16",
          "bg-blue-500 hover:bg-blue-600 transition-all duration-500",
          "flex items-center justify-center shadow-lg cursor-pointer",
          "rounded-full hover:scale-110 z-50"
        )}
      >
        <img src="/hauska-white.svg" alt="Chat" className="w-9 h-9" />
      </button>
    );
  }

  return (
    <TooltipProvider>
      <div
        className={cn(
          isFullscreen
            ? "fixed inset-4 md:inset-8 w-auto h-auto"
            : "fixed max-h-[100vh] w-full z-50 md:bottom-24 md:right-4 md:max-w-[92vw] sm:w-[450px] md:max-h-[85vh] min-h-[96%] md:min-h-[600px]",
          "bg-white dark:bg-card border md:rounded-lg shadow-xl",
          "flex flex-col z-50",
          "transition-all duration-500 ease-in-out transform",
          isFullscreen ? "scale-100" : "scale-100",
          "animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between p-4 border-b",
            isFullscreen && "md:px-6"
          )}
        >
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
              <p className="text-xs text-muted-foreground">
                Powered by Perplexity
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() =>
                    toast.warning(
                      "Clear chat functionality not implemented yet"
                    )
                  }
                  className="p-2 hover:bg-muted-foreground/5 rounded-sm transition-colors"
                >
                  <RiResetLeftLine className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="w-auto px-3 py-1.5" side="bottom">
                Reset Chat
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 hover:bg-muted-foreground/5 rounded-sm transition-colors hidden sm:block"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent className="w-auto px-3 py-1.5" side="bottom">
                {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => {
                    setIsFullscreen(false);
                    handleClose();
                  }}
                  className="p-1 hover:bg-muted-foreground/5 rounded-sm transition-colors"
                >
                  <MinusIcon className="w-5 h-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="w-auto px-3 py-1.5" side="bottom">
                Minimize
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div
          ref={messagesContainerRef}
          className={cn(
            "flex-1 overflow-y-auto p-2 sm:p-4 order-2",
            isFullscreen && "md:px-6"
          )}
        >
          {messageList}
        </div>

        {/* Extract the chat input to a separate component */}
        <ChatInput
          inputValue={inputValue}
          setInputValue={setInputValue}
          handleSubmit={handleSubmit}
          textareaRef={textareaRef}
          adjustTextareaHeight={adjustTextareaHeight}
          handleFileButtonClick={handleFileButtonClick}
          fileInputRef={fileInputRef}
          handleFileChange={handleFileChange}
          selectedFiles={selectedFiles}
          renderFilePreview={renderFilePreview}
          isFullscreen={isFullscreen}
        />
      </div>
    </TooltipProvider>
  );
}
