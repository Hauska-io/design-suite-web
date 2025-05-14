export interface Message {
  _id: string;
  query_message?: string;
  response_message?: string;
  created_at: string;
  user_id: string;
}

export interface SendMessageResponse {
  status: string;
  message: string;
  data: {
    response: string;
  };
  meta: null;
}

export interface ListMessagesResponse {
  status?: string;
  message?: string;
  data: {
    chats: Message[];
  };
  meta: null;
}

export interface DeleteMessageResponse {
  status: string;
  message: string;
  data: null;
  meta: null;
}

export interface ClearChatResponse {
  status: string;
  message: string;
  data: null;
  meta: null;
}
