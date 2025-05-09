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
  FileImage,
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
            <div className="w-full h-fit p-1 sm:p-2 pb-0">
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
  }: MessageListProps & {
    isTyping: boolean;
    handleCopyMessage: (message: string) => void;
  }) => {
    return (
      <div className={cn("space-y-4", isFullscreen && "max-w-4xl mx-auto")}>
        {messages.length === 0 && (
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadMessages();
    }
  }, [isOpen, isAuthenticated]);

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await chatService.listMessages(token);

      if (response?.data?.chats) {
        setMessages(
          response.data.chats.map((msg) => ({
            ...msg,
            timestamp: new Date(msg.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            status: "sent",
          }))
        );
      }
    } catch (error) {
      console.error("Failed to load messages:", error);
      toast.error("Failed to load messages");
    }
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

    setMessages((prev) => [...prev, userMessage]);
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

        setMessages((prev) => [...prev, aiMessage]);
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

  const handleCopyMessage = (message: string) => {
    navigator.clipboard
      .writeText(message)
      .then(() => {
        toast.success("Message copied to clipboard");
      })
      .catch((error) => {
        console.error("Failed to copy message:", error);
        toast.error("Failed to copy message");
      });
  };

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newFiles: FilePreview[] = [];

      // Limit to 5 files
      const filesToProcess = Array.from(files).slice(0, 5);

      filesToProcess.forEach((file) => {
        // Check file type
        const fileType = file.type.split("/")[0];
        if (fileType === "image") {
          const previewUrl = URL.createObjectURL(file);
          newFiles.push({
            file,
            previewUrl,
            type: "image",
          });
        } else {
          // For non-image files
          newFiles.push({
            file,
            previewUrl: "",
            type: "document",
          });
        }
      });

      setSelectedFiles([...selectedFiles, ...newFiles].slice(0, 5));
      setIsPreviewMode(true);
      e.target.value = ""; // Clear the input
    }
  };

  const removeFile = (index: number) => {
    const newFiles = [...selectedFiles];
    if (newFiles[index].previewUrl) {
      URL.revokeObjectURL(newFiles[index].previewUrl);
    }
    newFiles.splice(index, 1);
    setSelectedFiles(newFiles);
    if (newFiles.length === 0) {
      setIsPreviewMode(false);
    }
  };

  const renderFilePreview = () => {
    if (selectedFiles.length === 0) return null;

    return (
      <div className="w-full pt-1">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {selectedFiles.map((file, index) => {
            // Determine file type and icon
            let FileIcon = FileText;
            let fileType = "FILE";
            let iconColor = "text-slate-100";

            const extension = file.file.name.split(".").pop()?.toLowerCase();

            if (file.type === "image") {
              FileIcon = FileImage;
              fileType = "IMG";
              iconColor = "text-slate-100";
            } else if (extension === "pdf") {
              FileIcon = FileText;
              fileType = "PDF";
              iconColor = "text-slate-100";
            } else if (extension === "json") {
              FileIcon = FileJson;
              fileType = "JSON";
              iconColor = "text-slate-100";
            } else if (["doc", "docx"].includes(extension || "")) {
              FileIcon = FileText;
              fileType = "DOC";
              iconColor = "text-slate-100";
            } else if (["xls", "xlsx"].includes(extension || "")) {
              FileIcon = FileText;
              fileType = "XLS";
              iconColor = "text-slate-100";
            } else if (extension === "txt") {
              FileIcon = FileText;
              fileType = "TXT";
              iconColor = "text-slate-100";
            } else {
              FileIcon = File;
            }

            return (
              <div
                key={index}
                className="relative flex-shrink-0 rounded-md overflow-hidden bg-slate-700 dark:bg-slate-800 w-[230px] max-w-full"
              >
                <div className="flex items-stretch">
                  <div className="w-14 h-14 flex items-center justify-center bg-slate-600">
                    {file.type === "image" && file.previewUrl ? (
                      <img
                        src={file.previewUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileIcon className={`w-7 h-7 ${iconColor}`} />
                    )}
                  </div>
                  <div className="flex flex-col justify-center px-2 py-2 flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {file.file.name}
                    </div>
                    <div className="text-xs text-slate-300">{fileType}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="self-start p-1 m-1 rounded-full bg-slate-600 hover:bg-slate-500"
                  >
                    <XIcon className="w-3 h-3 text-white" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Memoize the messageList to prevent unnecessary re-renders
  const messageList = useMemo(
    () => (
      <MessageList
        messages={messages}
        pendingMessages={pendingMessages}
        messagesEndRef={messagesEndRef}
        isFullscreen={isFullscreen}
        isTyping={isTyping}
        handleCopyMessage={handleCopyMessage}
      />
    ),
    [messages, pendingMessages, isFullscreen, isTyping]
  );

  if (!isOpen) {
    return (
      <button
        id="chat-widget"
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-4 right-4 w-14 h-14 sm:w-16 sm:h-16",
          "bg-blue-500 hover:bg-blue-600 transition-all duration-500",
          "flex items-center justify-center shadow-lg cursor-pointer",
          "rounded-full hover:scale-110 z-50"
        )}
      >
        <img
          src="/hauska-white.svg"
          alt="Chat"
          className="w-7 h-7 sm:w-9 sm:h-9"
        />
      </button>
    );
  }

  return (
    <TooltipProvider>
      <div
        className={cn(
          isFullscreen
            ? "fixed inset-4 md:inset-8 w-auto h-auto"
            : "fixed bottom-4 right-4 w-[92vw] sm:w-[450px] max-h-[85vh] min-h-[96%] md:min-h-[600px]",
          "bg-white dark:bg-card border rounded-lg shadow-xl",
          "flex flex-col z-50",
          "transition-all duration-500 ease-in-out transform",
          isFullscreen ? "scale-100" : "scale-100",
          "animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
        )}
      >
        {/* Header */}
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
                    setIsOpen(false);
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
