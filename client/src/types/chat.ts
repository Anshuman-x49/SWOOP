export type MessageStatus =
  | "local"
  | "sending"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export interface ChatParticipant {
  id: string;
  name: string;
  image: string | null;
  isOnline: boolean;
}

export interface Message {
  id: string;
  clientMessageId: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  body: string;
  createdAt: string;
  status: MessageStatus;
  deliveredAt?: string | null;
}

export interface ConversationPreview {
  id: string;
  body: string;
  senderId: string;
  createdAt: string;
  status?: MessageStatus;
}

export interface Conversation {
  id: string;
  participant: ChatParticipant;
  lastMessage: ConversationPreview | null;
  unreadCount: number;
  isPinned: boolean;
}

export interface ChatService {
  listConversations(): Promise<Conversation[]>;
  getConversation(conversationId: string): Promise<Conversation | null>;
  listMessages(conversationId: string): Promise<Message[]>;
  sendLocalMessage(params: {
    conversationId: string;
    senderId: string;
    recipientId: string;
    body: string;
    clientMessageId: string;
  }): Promise<Message>;
}
