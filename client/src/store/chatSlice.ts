import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { createClientMessageId } from "@/lib/format";
import { chatService } from "@/services/chatService";
import type { Conversation, Message } from "@/types/chat";

export interface ChatState {
  conversations: Conversation[];
  messagesByConversation: Record<string, Message[]>;
  searchQuery: string;
  loadingConversations: boolean;
  loadingMessagesByConversation: Record<string, boolean>;
  error: string | null;
}

const initialState: ChatState = {
  conversations: [],
  messagesByConversation: {},
  searchQuery: "",
  loadingConversations: false,
  loadingMessagesByConversation: {},
  error: null,
};

export const loadConversations = createAsyncThunk<Conversation[]>(
  "chat/loadConversations",
  async () => chatService.listConversations(),
);

export const loadMessages = createAsyncThunk<
  { conversationId: string; messages: Message[] },
  string
>("chat/loadMessages", async (conversationId) => ({
  conversationId,
  messages: await chatService.listMessages(conversationId),
}));

export const sendLocalMessage = createAsyncThunk<
  { conversationId: string; message: Message },
  {
    conversationId: string;
    senderId: string;
    recipientId: string;
    body: string;
  }
>("chat/sendLocalMessage", async (params) => {
  const message = await chatService.sendLocalMessage({
    ...params,
    clientMessageId: createClientMessageId(),
  });
  return { conversationId: params.conversationId, message };
});

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    markConversationReadLocal(state, action: PayloadAction<string>) {
      const target = state.conversations.find((c) => c.id === action.payload);
      if (target) {
        target.unreadCount = 0;
      }
    },
    togglePinConversationLocal(state, action: PayloadAction<string>) {
      const target = state.conversations.find((c) => c.id === action.payload);
      if (target) {
        target.isPinned = !target.isPinned;
      }
    },
    resetChatState() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadConversations.pending, (state) => {
        state.loadingConversations = true;
        state.error = null;
      })
      .addCase(loadConversations.fulfilled, (state, action) => {
        state.loadingConversations = false;
        state.conversations = action.payload;
      })
      .addCase(loadConversations.rejected, (state) => {
        state.loadingConversations = false;
        state.error = "Couldn't load conversations.";
      })
      .addCase(loadMessages.pending, (state, action) => {
        state.loadingMessagesByConversation[action.meta.arg] = true;
      })
      .addCase(loadMessages.fulfilled, (state, action) => {
        state.loadingMessagesByConversation[action.payload.conversationId] =
          false;
        state.messagesByConversation[action.payload.conversationId] =
          action.payload.messages;
      })
      .addCase(loadMessages.rejected, (state, action) => {
        state.loadingMessagesByConversation[action.meta.arg] = false;
      })
      .addCase(sendLocalMessage.fulfilled, (state, action) => {
        const { conversationId, message } = action.payload;
        const current = state.messagesByConversation[conversationId] ?? [];
        state.messagesByConversation[conversationId] = [...current, message];

        const conversation = state.conversations.find(
          (c) => c.id === conversationId,
        );
        if (conversation) {
          conversation.lastMessage = {
            id: message.id,
            body: message.body,
            senderId: message.senderId,
            createdAt: message.createdAt,
            status: message.status,
          };
          state.conversations.sort((a, b) => {
            const timeA = a.lastMessage ? Date.parse(a.lastMessage.createdAt) : 0;
            const timeB = b.lastMessage ? Date.parse(b.lastMessage.createdAt) : 0;
            return timeB - timeA;
          });
        }
      });
  },
});

export const {
  setSearchQuery,
  markConversationReadLocal,
  togglePinConversationLocal,
  resetChatState,
} = chatSlice.actions;

export const selectChatState = (state: { chat: ChatState }) => state.chat;
export const selectConversations = (state: { chat: ChatState }) =>
  state.chat.conversations;
export const selectConversationById =
  (conversationId: string) => (state: { chat: ChatState }) =>
    state.chat.conversations.find((c) => c.id === conversationId) ?? null;
export const selectMessagesByConversation =
  (conversationId: string) => (state: { chat: ChatState }) =>
    state.chat.messagesByConversation[conversationId] ?? [];

export default chatSlice.reducer;
