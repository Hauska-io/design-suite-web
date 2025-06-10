import {
  SendMessageResponse,
  ListMessagesResponse,
  DeleteMessageResponse,
  ClearChatResponse,
} from "../types/chat.types";
import { chatApiClient } from "../client";
import * as sentryUtils from "../../lib/sentry";

export const chatService = {
  async sendMessage(
    message: string,
    image?: File
  ): Promise<SendMessageResponse> {
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Send message attempt",
      level: "info",
      data: { message },
    });

    return sentryUtils.withMonitoring("chat.sendMessage", async () => {
      if (!image) {
        const response = await chatApiClient.post<SendMessageResponse>(
          "/chats/send-message",
          { message }
        );
        return response.data;
      }

      const formData = new FormData();
      formData.append("message", message);
      formData.append("image", image);

      const response = await chatApiClient.post<SendMessageResponse>(
        "/chats/send-message",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    });
  },

  async getMessages(): Promise<ListMessagesResponse> {
    const response = await chatApiClient.get<ListMessagesResponse>(
      "/chats/list-messages"
    );
    return response.data;
  },

  async deleteMessage(messageId: string): Promise<DeleteMessageResponse> {
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Send message attempt",
      level: "info",
      data: { messageId },
    });

    return sentryUtils.withMonitoring("chat.deleteMessage", async () => {
      const response = await chatApiClient.delete<DeleteMessageResponse>(
        `/chats/delete-message/${messageId}`
      );
      return response.data;
    });
  },

  async clearChat(): Promise<ClearChatResponse> {
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Clear chat attempt",
      level: "info",
    });

    return sentryUtils.withMonitoring("chat.clearChat", async () => {
      const response = await chatApiClient.delete<ClearChatResponse>(
        "/chats/clear-messages"
      );
      return response.data;
    });
  },
};
