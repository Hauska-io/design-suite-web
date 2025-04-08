import {
  ListMessagesResponse,
  Message,
  SendMessageResponse,
} from "./types/chat.types";

const API_URL = import.meta.env.VITE_USER_API_BASE_URL || "";

export const chatService = {
  sendMessage: async (
    message: string,
    token: string
  ): Promise<SendMessageResponse> => {
    const response = await fetch(`${API_URL}/chats/send-message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error("Failed to send message");
    }

    const data: SendMessageResponse = await response.json();
    return data;
  },

  listMessages: async (token: string): Promise<ListMessagesResponse> => {
    const response = await fetch(`${API_URL}/chats/list-messages`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch messages");
    }

    const data: ListMessagesResponse = await response.json();
    return data;
  },
};
