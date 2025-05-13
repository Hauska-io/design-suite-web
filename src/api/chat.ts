import { ListMessagesResponse, SendMessageResponse } from "./types/chat.types";
import { trackChat } from "../lib/analytics";
import * as sentryUtils from "../lib/sentry";

// Common handler for expired tokens
const handleExpiredToken = () => {
  localStorage.removeItem("token");
  sessionStorage.setItem("autoLogout", "true");
  window.location.href = "/login";
};

export const chatService = {
  sendMessage: async (
    message: string,
    token: string
  ): Promise<SendMessageResponse> => {
    const url = `http://146.190.4.124:10230/chats/send-message`;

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
        try {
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

            // Check if this is an authentication error
            if (
              response.status === 401 ||
              (data.message &&
                (data.message.toLowerCase().includes("token is expired") ||
                  data.message
                    .toLowerCase()
                    .includes("authentication failed") ||
                  data.message.toLowerCase().includes("invalid token")))
            ) {
              // Handle token expiration
              handleExpiredToken();
              throw new Error("Your session has expired. Please login again.");
            }

            // Additional check for error status in response body (even with 200 OK)
            if (data.status === "error") {
              // Check if this is an authentication error in response body
              if (
                data.message &&
                (data.message.toLowerCase().includes("token is expired") ||
                  data.message
                    .toLowerCase()
                    .includes("authentication failed") ||
                  data.message.toLowerCase().includes("invalid token"))
              ) {
                // Handle token expiration
                handleExpiredToken();
                throw new Error(
                  "Your session has expired. Please login again."
                );
              }

              throw new Error(data.message || "Failed to send message");
            }

            throw new Error(errorMessage);
          }

          return data;
        } catch (error) {
          // Rethrow the error to be handled by the caller
          throw error;
        }
      },
      { messageLength: message.length }
    );
  },

  listMessages: async (token: string): Promise<ListMessagesResponse> => {
    const url = `http://146.190.4.124:10230/chats/list-messages`;

    // Add breadcrumb for debugging
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Listing chat messages",
      level: "info",
    });

    // Track chat started when messages are loaded
    trackChat.chatStarted();

    return sentryUtils.withMonitoring("api.chat.listMessages", async () => {
      try {
        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        console.log("Raw API response:", data);

        // Transform the response to match our expected format
        if (data.status === "success" && data.data && data.data.chats) {
          // Map _id to id in each chat
          data.data.chats = data.data.chats.map((chat: any) => {
            return {
              ...chat,
              // Use _id as id
              id: chat._id,
              // Determine role based on message type
              role: chat.query_message ? "user" : "assistant",
            };
          });
        }

        if (!response.ok) {
          // Check if this is an authentication error
          if (
            response.status === 401 ||
            (typeof response.statusText === "string" &&
              (response.statusText.toLowerCase().includes("unauthorized") ||
                response.statusText.toLowerCase().includes("unauthenticated")))
          ) {
            // Handle token expiration
            handleExpiredToken();
            throw new Error("Your session has expired. Please login again.");
          }

          throw new Error("Failed to fetch messages");
        }

        // Additional check for error status in response body (even with 200 OK)
        if (data.status === "error") {
          // Check if this is an authentication error in response body
          if (
            data.message &&
            (data.message.toLowerCase().includes("token is expired") ||
              data.message.toLowerCase().includes("authentication failed") ||
              data.message.toLowerCase().includes("invalid token"))
          ) {
            // Handle token expiration
            handleExpiredToken();
            throw new Error("Your session has expired. Please login again.");
          }

          throw new Error(data.message || "Failed to fetch messages");
        }

        return data as ListMessagesResponse;
      } catch (error) {
        // Rethrow the error to be handled by the caller
        throw error;
      }
    });
  },

  clearMessages: async (
    token: string
  ): Promise<{ status: string; message: string }> => {
    const url = `http://146.190.4.124:10230/chats/clear-messages`;

    // Add breadcrumb for debugging
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Clearing all chat messages",
      level: "info",
    });

    return sentryUtils.withMonitoring("api.chat.clearMessages", async () => {
      try {
        const response = await fetch(url, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          // Check if this is an authentication error
          if (
            response.status === 401 ||
            (data.message &&
              (data.message.toLowerCase().includes("token is expired") ||
                data.message.toLowerCase().includes("authentication failed") ||
                data.message.toLowerCase().includes("invalid token")))
          ) {
            // Handle token expiration
            handleExpiredToken();
            throw new Error("Your session has expired. Please login again.");
          }

          throw new Error(data.message || "Failed to clear messages");
        }

        return data;
      } catch (error) {
        // Rethrow the error to be handled by the caller
        throw error;
      }
    });
  },

  deleteMessage: async (
    messageId: string,
    token: string
  ): Promise<{ status: string; message: string }> => {
    const url = `http://146.190.4.124:10230/chats/delete-message/${messageId}`;

    console.log(`API - Deleting message with ID: ${messageId}`);
    console.log(`API - Delete URL: ${url}`);

    // Add breadcrumb for debugging
    sentryUtils.addBreadcrumb({
      category: "chat",
      message: "Deleting chat message",
      level: "info",
      data: { messageId },
    });

    return sentryUtils.withMonitoring("api.chat.deleteMessage", async () => {
      try {
        const response = await fetch(url, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log(`API - Delete response status: ${response.status}`);

        let data;
        try {
          data = await response.json();
          console.log(`API - Delete response body:`, data);
        } catch (jsonError) {
          console.error(`API - Failed to parse JSON response:`, jsonError);
          data = { status: "error", message: "Invalid JSON response" };
        }

        if (!response.ok) {
          // Check if this is an authentication error
          if (
            response.status === 401 ||
            (data.message &&
              (data.message.toLowerCase().includes("token is expired") ||
                data.message.toLowerCase().includes("authentication failed") ||
                data.message.toLowerCase().includes("invalid token")))
          ) {
            // Handle token expiration
            handleExpiredToken();
            throw new Error("Your session has expired. Please login again.");
          }

          console.error(`API - Error deleting message:`, data.message);
          throw new Error(data.message || "Failed to delete message");
        }

        console.log(`API - Message deleted successfully:`, data);
        return data;
      } catch (error) {
        console.error(`API - Exception in deleteMessage:`, error);
        // Rethrow the error to be handled by the caller
        throw error;
      }
    });
  },
};
