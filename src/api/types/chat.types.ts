export interface Message {
  _id: string;
  query_message?: string;
  response_message?: string;
  created_at: string;
  user_id: string;
  image_url?: string;
  citations?: string[];
  document_url?: string;
  file_name?: string;
  file_type?: string;
}

export interface SendMessageResponse {
  status: string;
  message: string;
  data: {
    response: string;
    image_url?: string;
    citations?: string[];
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
