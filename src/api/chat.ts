import { ListMessagesResponse, SendMessageResponse } from "./types/chat.types";
import { trackChat } from "../lib/analytics";
import * as sentryUtils from "../lib/sentry";

const API_URL = import.meta.env.VITE_USER_API_BASE_URL || "";

export const chatService = {
  sendMessage: async (
    message: string,
    token: string
  ): Promise<SendMessageResponse> => {
    const url = `${API_URL}/chats/send-message`;

    // Add breadcrumb for debugging
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Sending chat message",
      level: "info",
      data: { messageLength: message.length },
    });

    // Track message sending
    trackChat.messageSent(message.length);

    return sentryUtils.withMonitoring(
      "api.chat.sendMessage",
      async () => {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message }),
        });

        const data: SendMessageResponse = await response.json();

        // Track message received
        if (response.ok) {
          trackChat.messageReceived();
        }

        if (!response.ok) {
          const errorMessage = data.message || "Failed to send message";
          throw new Error(errorMessage);
        }

        return data;
      },
      { messageLength: message.length }
    );
  },

  listMessages: async (token: string): Promise<ListMessagesResponse> => {
    const url = `${API_URL}/chats/list-messages`;

    // Add breadcrumb for debugging
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Listing chat messages",
      level: "info",
    });

    // Track chat started when messages are loaded
    trackChat.chatStarted();

    return sentryUtils.withMonitoring("api.chat.listMessages", async () => {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data: ListMessagesResponse = await response.json();

      if (!response.ok) {
        throw new Error("Failed to fetch messages");
      }

      return data;
    });
  },
};
