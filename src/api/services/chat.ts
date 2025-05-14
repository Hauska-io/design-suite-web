import { chatApiClient } from "../client";
import {
  SendMessageResponse,
  ListMessagesResponse,
  DeleteMessageResponse,
  ClearChatResponse,
} from "../types/chat.types";

export const chatService = {
  async sendMessage(message: string): Promise<SendMessageResponse> {
    const response = await chatApiClient.post<SendMessageResponse>(
      "/chats/send-message",
      { message }
    );
    return response.data;
  },

  async getMessages(): Promise<ListMessagesResponse> {
    const response = await chatApiClient.get<ListMessagesResponse>(
      "/chats/list-messages"
    );
    return response.data;
  },

  async deleteMessage(messageId: string): Promise<DeleteMessageResponse> {
    const response = await chatApiClient.delete<DeleteMessageResponse>(
      `/chats/delete-message/${messageId}`
    );
    return response.data;
  },

  async clearChat(): Promise<ClearChatResponse> {
    const response = await chatApiClient.delete<ClearChatResponse>(
      "/chats/clear-messages"
    );
    return response.data;
  },
};
