import { ListMessagesResponse, SendMessageResponse } from "./types/chat.types";
import { trackChat } from "../lib/analytics";

const API_URL = import.meta.env.VITE_USER_API_BASE_URL || "";

export const chatService = {
  sendMessage: async (
    message: string,
    token: string
  ): Promise<SendMessageResponse> => {
    const url = `${API_URL}/chats/send-message`;

    try {
      // Track message sending
      trackChat.messageSent(message.length);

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
        throw new Error("Failed to send message");
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  listMessages: async (token: string): Promise<ListMessagesResponse> => {
    const url = `${API_URL}/chats/list-messages`;

    try {
      // Track chat started when messages are loaded
      trackChat.chatStarted();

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
    } catch (error) {
      throw error;
    }
  },
};
