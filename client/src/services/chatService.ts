import {
  INITIAL_MOCK_CONVERSATIONS,
  INITIAL_MOCK_MESSAGES,
} from "@/data/mockChats";
import type { ChatService, Conversation, Message } from "@/types/chat";

function cloneConversations(items: Conversation[]): Conversation[] {
  return items.map((item) => ({
    ...item,
    participant: { ...item.participant },
    lastMessage: item.lastMessage ? { ...item.lastMessage } : null,
  }));
}

function cloneMessages(items: Message[]): Message[] {
  return items.map((item) => ({ ...item }));
}

/**
 * Local mock implementation kept behind the ChatService contract so REST and
 * Socket.IO integrations can replace it without rewriting screen components.
 */
class MockChatService implements ChatService {
  private conversations = cloneConversations(INITIAL_MOCK_CONVERSATIONS);
  private messagesByConversation: Record<string, Message[]> = Object.fromEntries(
    Object.entries(INITIAL_MOCK_MESSAGES).map(([id, items]) => [
      id,
      cloneMessages(items),
    ]),
  );

  async listConversations(): Promise<Conversation[]> {
    return cloneConversations(this.conversations).sort((a, b) => {
      const timeA = a.lastMessage ? Date.parse(a.lastMessage.createdAt) : 0;
      const timeB = b.lastMessage ? Date.parse(b.lastMessage.createdAt) : 0;
      return timeB - timeA;
    });
  }

  async getConversation(conversationId: string): Promise<Conversation | null> {
    const found = this.conversations.find((item) => item.id === conversationId);
    return found
      ? {
          ...found,
          participant: { ...found.participant },
          lastMessage: found.lastMessage ? { ...found.lastMessage } : null,
        }
      : null;
  }

  async listMessages(conversationId: string): Promise<Message[]> {
    return cloneMessages(this.messagesByConversation[conversationId] ?? []);
  }

  async sendLocalMessage(params: {
    conversationId: string;
    senderId: string;
    recipientId: string;
    body: string;
    clientMessageId: string;
  }): Promise<Message> {
    const nowIso = new Date().toISOString();
    const message: Message = {
      id: `local-${params.clientMessageId}`,
      clientMessageId: params.clientMessageId,
      conversationId: params.conversationId,
      senderId: params.senderId,
      recipientId: params.recipientId,
      body: params.body,
      createdAt: nowIso,
      status: "local",
      deliveredAt: null,
    };

    const existing = this.messagesByConversation[params.conversationId] ?? [];
    this.messagesByConversation[params.conversationId] = [...existing, message];

    this.conversations = this.conversations.map((conv) =>
      conv.id === params.conversationId
        ? {
            ...conv,
            lastMessage: {
              id: message.id,
              body: message.body,
              senderId: message.senderId,
              createdAt: message.createdAt,
              status: message.status,
            },
          }
        : conv,
    );

    return { ...message };
  }
}

export const chatService: ChatService = new MockChatService();
