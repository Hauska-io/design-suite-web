const API_URL = import.meta.env.VITE_USER_API_BASE_URL || "";

export interface Message {
  id: string;
  query_message?: string;
  response_message?: string;
  role: "user" | "assistant";
  created_at: string;
  user_id: string;
}

export interface SendMessageRequest {
  message: string;
}

export interface SendMessageResponse {
  data: Message;
}

export interface ListMessagesResponse {
  data: {
    chats: Message[];
  };
}

export const chatService = {
  sendMessage: async (message: string, token: string): Promise<Message> => {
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
    return data.data;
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
