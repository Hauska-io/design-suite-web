import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chatService } from "@/api/services/chat";

const CHAT_KEYS = {
  all: ["chats"] as const,
  messages: () => [...CHAT_KEYS.all, "messages"] as const,
};

export const useGetMessages = () => {
  return useQuery({
    queryKey: CHAT_KEYS.messages(),
    queryFn: () => chatService.getMessages(),
  });
};

export interface SendMessageParams {
  message: string;
  image?: File;
}

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: SendMessageParams | string) => {
      if (typeof params === "string") {
        return chatService.sendMessage(params);
      }
      return chatService.sendMessage(params.message, params.image);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAT_KEYS.messages() });
    },
  });
};

export const useDeleteMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) => chatService.deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAT_KEYS.messages() });
    },
  });
};

export const useClearChat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => chatService.clearChat(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAT_KEYS.messages() });
    },
  });
};
