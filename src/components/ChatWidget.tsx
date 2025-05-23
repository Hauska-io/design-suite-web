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
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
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
import {
  useGetMessages,
  useSendMessage,
  useDeleteMessage,
  useClearChat,
} from "@/hooks/useChat";
import { trackChat } from "@/lib/vercelAnalytics";
import {
  useChatContext,
  FilePreview as ChatFilePreview,
} from "@/lib/contexts/ChatContext";
import {
  getFileIcon,
  getFileType,
  getSupportedFileTypes,
  isFileSupported,
} from "@/lib/utils";
import { FaExternalLinkAlt } from "react-icons/fa";

type DeleteMessageFunction = (messageId: string) => Promise<void>;

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const ConfirmationModal = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isLoading = false,
}: ConfirmationModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in-0">
      <div
        className="bg-white dark:bg-card max-w-md w-full rounded-lg shadow-lg overflow-hidden animate-in zoom-in-90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <AlertCircle className="h-6 w-6 text-yellow-500" />
            <h3 className="text-lg font-semibold">{title}</h3>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
            {message}
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="px-4 py-2 text-sm rounded-md border border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800 transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="px-4 py-2 text-sm rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading && (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white animate-spin rounded-full"></div>
              )}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface Message extends ApiMessage {
  timestamp: string;
  status?: "sending" | "sent" | "error";
  hasFile?: boolean;
}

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
  selectedFiles: ChatFilePreview[];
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
  handleDeleteMessage: DeleteMessageFunction;
  handleImageClick: (imageUrl: string) => void;
}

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
                multiple={false}
                accept={getSupportedFileTypes()}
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
                disabled={
                  !inputValue.trim() ||
                  (selectedFiles.length > 0 && !inputValue.trim())
                }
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

interface ImageViewerProps {
  isOpen: boolean;
  imageUrl: string;
  onClose: () => void;
}

const ImageViewer = ({ isOpen, imageUrl, onClose }: ImageViewerProps) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center animate-in fade-in-0 rounded-md px-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors z-10"
        aria-label="Close image viewer"
      >
        <XIcon className="w-6 h-6" />
      </button>

      <div className="max-w-[100vw] max-h-[100vh] relative">
        <img
          src={imageUrl}
          alt="Enlarged view"
          className="max-w-full max-h-[100vh] object-contain rounded-md"
        />
      </div>
    </div>
  );
};

const MessageList = memo(
  ({
    messages,
    pendingMessages,
    messagesEndRef,
    isFullscreen,
    isTyping,
    handleCopyMessage,
    handleDeleteMessage,
    loadingMoreMessages,
    hasMoreMessages,
    totalMessagesCount,
    displayedMessagesCount,
    handleImageClick,
  }: MessageListProps & {
    isTyping: boolean;
    handleCopyMessage: (message: string) => void;
    handleDeleteMessage: DeleteMessageFunction;
    hasMoreMessages: boolean;
    totalMessagesCount: number;
    displayedMessagesCount: number;
    handleImageClick: (imageUrl: string) => void;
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
            const isPending = pendingMessages.has(message._id);
            const isError = message.status === "error";

            console.log(message);

            return (
              <div key={message._id} data-id={message._id}>
                {message.query_message && (
                  <div
                    className={cn(
                      "flex justify-end items-end flex-col group w-full"
                    )}
                  >
                    <div className="relative max-w-full flex flex-col items-end">
                      {message.document_url ? (
                        <div className="flex mt-2 mb-1 max-w-full">
                          <a
                            href={message.document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors max-w-full"
                          >
                            <div className="flex-shrink-0">
                              <img
                                src={getFileIcon(
                                  message.file_name || "",
                                  message.file_type
                                )}
                                alt="File icon"
                                className="w-10 h-10 object-contain"
                                onError={(e) => {
                                  // Fallback to text icon if image fails to load
                                  (e.target as HTMLImageElement).src =
                                    "/icons/TXT.svg";
                                }}
                              />
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {message.file_name || "Document"}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                                {message.file_type?.split("/")[1] ||
                                  message.file_type ||
                                  "Unknown type"}
                              </p>
                            </div>
                            <div className="flex-shrink-0 opacity-70 mr-2">
                              <FaExternalLinkAlt />
                            </div>
                          </a>
                        </div>
                      ) : message.image_url ? (
                        <div className="mt-2 mb-1">
                          <img
                            src={message.image_url}
                            alt="Message attachment"
                            className="max-w-full max-h-[250px] rounded-md object-contain cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() =>
                              handleImageClick(message.image_url as string)
                            }
                          />
                        </div>
                      ) : (
                        isPending &&
                        message.hasFile && (
                          <div className="mt-2 mb-1 bg-slate-200 dark:bg-slate-700 rounded-md w-[200px] h-[150px] flex items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
                          </div>
                        )
                      )}
                      <div
                        className={cn(
                          "rounded-2xl px-4 pb-2 pt-1 w-fit",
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
                          Copy Message
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => {
                              if (message._id) {
                                handleDeleteMessage(message._id);
                              } else {
                                console.warn(
                                  "No message._id available for deletion"
                                );
                              }
                            }}
                            className="p-1 sm:p-1.5 rounded-sm bg-transparent hover:dark:bg-slate-700"
                            aria-label="Delete message"
                            data-messageid={message._id}
                          >
                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 opacity-50" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          className="w-auto px-3 py-1.5"
                          side="bottom"
                        >
                          Delete Message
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
                          "w-full rounded-2xl px-4 py-3 bg-slate-100 dark:bg-slate-600 rounded-bl-sm break-words overflow-hidden"
                        )}
                      >
                        <MarkdownMessage
                          content={message.response_message}
                          fromUser={false}
                          citations={message.citations}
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
  const [selectedFiles, setSelectedFiles] = useState<ChatFilePreview[]>([]);
  const [, setIsPreviewMode] = useState(false);
  const [isFirstOpen, setIsFirstOpen] = useState(true);
  const [storedScrollPosition, setStoredScrollPosition] = useState(0);

  const [showClearModal, setShowClearModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(
    null
  );

  const [page, setPage] = useState(1);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const messagesPerPage = 10;
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(true);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewedImageUrl, setViewedImageUrl] = useState("");

  // Get selectedChatFile from context
  const { selectedChatFile, setSelectedChatFile } = useChatContext();

  // Effect to handle selectedChatFile changes
  useEffect(() => {
    if (selectedChatFile) {
      // Clear any existing files first
      selectedFiles.forEach((file) => {
        if (file.previewUrl) {
          URL.revokeObjectURL(file.previewUrl);
        }
      });

      // Add the selected file from context
      setSelectedFiles([selectedChatFile]);
      setIsPreviewMode(true);

      // Open the chat if it's not already open
      if (!isOpen) {
        setIsOpen(true);
      }

      // Clear the context after setting the file
      setSelectedChatFile(null);
    }
  }, [selectedChatFile, selectedFiles, isOpen, setSelectedChatFile]);

  const {
    data: messagesResponse,
    isLoading: isMessagesLoading,
    isFetching: loadingMoreMessages,
  } = useGetMessages();

  const { mutate: sendMessageMutation, isPending: isSendingMessage } =
    useSendMessage();

  const { mutate: deleteMessageMutation, isPending: isDeletingMessage } =
    useDeleteMessage();

  const { mutate: clearChatMutation, isPending: isClearingChat } =
    useClearChat();

  const scrollToBottom = () => {
    if (shouldScrollToBottom && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);

      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
      }, 300);
    }
  };

  const handleClose = () => {
    if (messagesContainerRef.current) {
      setStoredScrollPosition(messagesContainerRef.current.scrollTop);
    }
    setIsOpen(false);
  };

  const handleOpen = () => {
    setIsOpen(true);
    if (isFirstOpen) {
      setIsFirstOpen(false);
      setShouldScrollToBottom(true);
    } else {
      setShouldScrollToBottom(false);
    }
  };

  useEffect(() => {
    if (
      isOpen &&
      !isFirstOpen &&
      messagesContainerRef.current &&
      storedScrollPosition > 0
    ) {
      setTimeout(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = storedScrollPosition;
        }
      }, 100);
    }
  }, [isOpen, isFirstOpen, storedScrollPosition]);

  useEffect(() => {
    if (isOpen && displayedMessages.length > 0 && shouldScrollToBottom) {
      scrollToBottom();
    }
  }, [displayedMessages, isOpen]);

  useEffect(() => {
    if (isOpen && isFirstOpen) {
      scrollToBottom();
    }
  }, [isOpen, isFirstOpen]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (
        container.scrollTop < 100 &&
        hasMoreMessages &&
        !loadingMoreMessages
      ) {
        const scrollHeightBeforeLoad = container.scrollHeight;
        const scrollPositionBeforeLoad = container.scrollTop;

        loadMoreMessages();

        const repositionScroll = () => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            const heightDifference = newScrollHeight - scrollHeightBeforeLoad;
            container.scrollTop = scrollPositionBeforeLoad + heightDifference;
          }
        };

        const observer = new MutationObserver(() => {
          repositionScroll();
          observer.disconnect();
        });

        observer.observe(container, { childList: true, subtree: true });

        setTimeout(repositionScroll, 300);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [messagesContainerRef, hasMoreMessages, loadingMoreMessages]);

  useEffect(() => {
    if (messages.length === 0) {
      setDisplayedMessages([]);
      setHasMoreMessages(false);
      return;
    }

    const sortedMessages = [...messages].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    const totalMessages = sortedMessages.length;
    const totalDisplayed = page * messagesPerPage;
    setHasMoreMessages(totalMessages > totalDisplayed);

    const startIndex = Math.max(0, totalMessages - totalDisplayed);
    const messagesToDisplay = sortedMessages.slice(startIndex);

    setDisplayedMessages(messagesToDisplay);
  }, [messages, page, messagesPerPage]);

  useEffect(() => {
    if (messagesResponse?.data?.chats) {
      const formattedMessages = messagesResponse.data.chats.map((msgData) => {
        return {
          _id: msgData._id,
          query_message: msgData.query_message,
          response_message: msgData.response_message,
          created_at: msgData.created_at,
          user_id: msgData.user_id,
          image_url: msgData.image_url,
          citations: msgData.citations,
          document_url: msgData.document_url,
          file_name: msgData.file_name,
          file_type: msgData.file_type,
          timestamp: new Date(msgData.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: "sent" as const,
          hasFile: msgData.image_url ? true : false,
        } as Message;
      });

      setMessages(formattedMessages);
      setPage(1);
      setShouldScrollToBottom(isFirstOpen);
    }
  }, [messagesResponse, isFirstOpen]);

  const loadMoreMessages = () => {
    if (!hasMoreMessages) return;
    setShouldScrollToBottom(false);
    setPage((prevPage) => prevPage + 1);
  };

  const updateMessageStatus = useCallback(
    (messageId: string, status: Message["status"]) => {
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg._id === messageId ? { ...msg, status } : msg
        )
      );
    },
    []
  );

  const adjustTextareaHeight = useCallback(
    (target: HTMLTextAreaElement | null, reset = false) => {
      if (!target) return;

      if (reset) {
        target.style.height = "26px";
        return;
      }

      target.style.height = "";
      const newHeight = Math.min(target.scrollHeight, 15 * 24);
      target.style.height = `${newHeight}px`;
    },
    []
  );

  const resetTextarea = useCallback(() => {
    setInputValue("");
    adjustTextareaHeight(textareaRef.current, true);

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

    // Clear any existing files first
    selectedFiles.forEach((file) => {
      if (file.previewUrl) {
        URL.revokeObjectURL(file.previewUrl);
      }
    });

    // Only take the first file (since we're restricting to single selection)
    const file = files[0];

    // Check if file is supported (images and documents)
    if (!isFileSupported(file)) {
      toast.error(
        "Only image and document files are supported (PDF, DOC, DOCX, TXT, CSV, JSON, etc.)"
      );
      return;
    }

    const detectedFileType = getFileType(file);

    const newFile: ChatFilePreview = {
      file,
      previewUrl: detectedFileType === "image" ? URL.createObjectURL(file) : "",
      type:
        detectedFileType === "image"
          ? "image"
          : detectedFileType === "document"
          ? "document"
          : "unknown",
    };

    setSelectedFiles([newFile]); // Replace existing files
    setIsPreviewMode(true);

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
            key={file.previewUrl || file.file.name}
            className="group relative bg-white dark:bg-card p-2 px-2.5 rounded-md flex items-center gap-2 flex-shrink-0"
          >
            {file.type === "image" && file.previewUrl ? (
              <img
                src={file.previewUrl}
                alt={file.file.name}
                className="w-7 h-7 object-cover rounded"
              />
            ) : (
              <img
                src={getFileIcon(file.file.name, file.file.type)}
                alt="File icon"
                className="w-7 h-7 object-contain"
                onError={(e) => {
                  // Fallback to text icon if image fails to load
                  (e.target as HTMLImageElement).src = "/icons/TXT.svg";
                }}
              />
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

  const clearMessages = async () => {
    setShowClearModal(true);
  };

  const handleClearConfirm = async () => {
    clearChatMutation(undefined, {
      onSuccess: () => {
        setMessages([]);
        toast.success("Chat history cleared");
      },
      onError: (error) => {
        console.error("Failed to clear messages:", error);
        toast.error("Failed to clear messages");
      },
      onSettled: () => {
        setShowClearModal(false);
      },
    });
  };

  const handleDeleteMessage: DeleteMessageFunction = async (messageId) => {
    setDeletingMessageId(messageId);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingMessageId) {
      setShowDeleteModal(false);
      return;
    }

    const messageId = deletingMessageId;

    if (messageId.startsWith("client-")) {
      setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
      toast.success("Message deleted");
      setShowDeleteModal(false);
      setDeletingMessageId(null);
      return;
    }

    deleteMessageMutation(messageId, {
      onSuccess: () => {
        setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
        toast.success("Message deleted");
      },
      onError: (error) => {
        console.error("Failed to delete message:", error);
        toast.error("Failed to delete message");
      },
      onSettled: () => {
        setShowDeleteModal(false);
        setDeletingMessageId(null);
      },
    });
  };

  const handleImageClick = (imageUrl: string) => {
    setViewedImageUrl(imageUrl);
    setViewerOpen(true);
  };

  const messageList = useMemo(() => {
    return (
      <MessageList
        messages={displayedMessages}
        pendingMessages={pendingMessages}
        messagesEndRef={messagesEndRef}
        isFullscreen={isFullscreen}
        isTyping={isTyping || isSendingMessage}
        handleCopyMessage={handleCopyMessage}
        handleDeleteMessage={handleDeleteMessage}
        loadingMoreMessages={loadingMoreMessages}
        hasMoreMessages={hasMoreMessages}
        totalMessagesCount={messages.length}
        displayedMessagesCount={displayedMessages.length}
        handleImageClick={handleImageClick}
      />
    );
  }, [
    displayedMessages,
    pendingMessages,
    isFullscreen,
    isTyping,
    isSendingMessage,
    handleCopyMessage,
    handleDeleteMessage,
    loadingMoreMessages,
    hasMoreMessages,
    messages,
    displayedMessages.length,
  ]);

  const addMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
    setShouldScrollToBottom(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim().length === 0 && selectedFiles.length === 0) return;

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMessage: Message = {
      _id: `client-user-${Date.now()}`,
      query_message: inputValue,
      created_at: new Date().toISOString(),
      user_id: "current",
      timestamp,
      status: "sending",
      hasFile: selectedFiles.length > 0,
    };

    // We'll no longer add the preview URL directly to avoid showing it before server confirms
    addMessage(userMessage);
    setPendingMessages((prev) => new Set(prev).add(userMessage._id));

    // Prepare message data
    const messageData =
      selectedFiles.length > 0
        ? {
            message: inputValue,
            image: selectedFiles[0].file,
          }
        : inputValue;

    resetTextarea();
    setIsTyping(true);
    trackChat.messageSent(inputValue.length);

    sendMessageMutation(messageData, {
      onSuccess: (response) => {
        updateMessageStatus(userMessage._id, "sent");
        setPendingMessages((prev) => {
          const newSet = new Set(prev);
          newSet.delete(userMessage._id);
          return newSet;
        });

        // Update the user message with the image URL if it's in the response
        if (response?.data?.image_url) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg._id === userMessage._id
                ? { ...msg, image_url: response.data.image_url }
                : msg
            )
          );
        }

        if (response?.data?.response) {
          const aiMessage: Message = {
            _id: `client-assistant-${Date.now()}`,
            query_message: "",
            response_message: response.data.response,
            created_at: new Date().toISOString(),
            user_id: "assistant",
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            status: "sent",
            // Add the image URL if it exists in the response
            image_url: response?.data?.image_url,
            hasFile: response?.data?.image_url ? true : false,
            citations: response?.data?.citations,
          };

          addMessage(aiMessage);
        }
      },
      onError: (error) => {
        console.error("Failed to send message:", error);
        updateMessageStatus(userMessage._id, "error");
        setPendingMessages((prev) => {
          const newSet = new Set(prev);
          newSet.delete(userMessage._id);
          return newSet;
        });
        toast.error("Failed to send message");
      },
      onSettled: () => {
        setIsTyping(false);
      },
    });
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
            : "fixed inset-4 z-50 md:bottom-24 md:right-4 md:left-auto md:max-w-[92vw] sm:w-[450px] max-h-[89vh] h-[87.5%] rounded-xl md:min-h-[600px]",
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
                  onClick={clearMessages}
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
          {isMessagesLoading && !messages.length ? (
            <div className="flex flex-1 h-full items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-200" />
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-400" />
                </div>
                <span className="text-sm text-muted-foreground">
                  Loading messages...
                </span>
              </div>
            </div>
          ) : (
            messageList
          )}
        </div>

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

        <ImageViewer
          isOpen={viewerOpen}
          imageUrl={viewedImageUrl}
          onClose={() => setViewerOpen(false)}
        />

        <ConfirmationModal
          isOpen={showClearModal}
          title="Clear All Messages"
          message="Are you sure you want to clear all messages? This action cannot be undone."
          confirmText="Clear All"
          cancelText="Cancel"
          onConfirm={handleClearConfirm}
          onCancel={() => setShowClearModal(false)}
          isLoading={isClearingChat}
        />

        <ConfirmationModal
          isOpen={showDeleteModal}
          title="Delete Message"
          message="Are you sure you want to delete this message? This action cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteModal(false)}
          isLoading={isDeletingMessage}
        />
      </div>
    </TooltipProvider>
  );
}
