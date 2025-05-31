import { createContext, useContext, useState, ReactNode } from "react";

export interface FilePreview {
  file: File;
  previewUrl: string;
  type: string;
}

interface ChatContextType {
  selectedChatFile: FilePreview | null;
  setSelectedChatFile: (file: FilePreview | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [selectedChatFile, setSelectedChatFile] = useState<FilePreview | null>(
    null
  );

  return (
    <ChatContext.Provider value={{ selectedChatFile, setSelectedChatFile }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
};
