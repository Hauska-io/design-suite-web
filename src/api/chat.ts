import { ListMessagesResponse, SendMessageResponse } from "./types/chat.types";
import logger from "./utils/logger";

const API_URL = import.meta.env.VITE_USER_API_BASE_URL || "";

export const chatService = {
  sendMessage: async (
    message: string,
    token: string
  ): Promise<SendMessageResponse> => {
    const startTime = new Date().getTime();
    const url = `${API_URL}/chats/send-message`;

    try {
      // Log the request
      logger.info({
        method: "POST",
        url,
        message: `API Request: POST ${url}`,
        data: { message },
      });

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });

      const data: SendMessageResponse = await response.json();
      const duration = new Date().getTime() - startTime;

      // Log the response
      logger.info({
        method: "POST",
        url,
        status: response.status,
        duration,
        message: `API Response: ${response.status} POST ${url}`,
        data,
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      return data;
    } catch (error) {
      const duration = new Date().getTime() - startTime;

      // Log the error
      logger.error({
        method: "POST",
        url,
        duration,
        message: `API Error: POST ${url}`,
        error,
      });

      throw error;
    }
  },

  listMessages: async (token: string): Promise<ListMessagesResponse> => {
    const startTime = new Date().getTime();
    const url = `${API_URL}/chats/list-messages`;

    try {
      // Log the request
      logger.info({
        method: "GET",
        url,
        message: `API Request: GET ${url}`,
      });

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data: ListMessagesResponse = await response.json();
      const duration = new Date().getTime() - startTime;

      // Log the response
      logger.info({
        method: "GET",
        url,
        status: response.status,
        duration,
        message: `API Response: ${response.status} GET ${url}`,
        data,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch messages");
      }

      return data;
    } catch (error) {
      const duration = new Date().getTime() - startTime;

      // Log the error
      logger.error({
        method: "GET",
        url,
        duration,
        message: `API Error: GET ${url}`,
        error,
      });

      throw error;
    }
  },
};
