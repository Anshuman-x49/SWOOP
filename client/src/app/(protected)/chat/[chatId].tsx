import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ConversationHeader } from "@/components/chat/ConversationHeader";
import { DateSeparator } from "@/components/chat/DateSeparator";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { MessageComposer } from "@/components/chat/MessageComposer";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { EmptyState, LoadingState } from "@/components/ui/StateViews";
import { MOCK_SELF_ID } from "@/data/mockChats";
import { formatDateSeparator, getCalendarDayKey } from "@/lib/format";
import { messageDraftSchema } from "@/lib/validation";
import {
  loadConversations,
  loadMessages,
  selectChatState,
  selectConversationById,
  selectMessagesByConversation,
  sendLocalMessage,
  togglePinConversationLocal,
} from "@/store/chatSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { spacing } from "@/theme";
import type { Message } from "@/types/chat";

type TimelineItem =
  | { kind: "date"; id: string; label: string }
  | { kind: "message"; id: string; message: Message };

export default function ConversationScreen() {
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{ chatId?: string }>();
  const chatId = typeof params.chatId === "string" ? params.chatId : "";

  const conversation = useAppSelector(selectConversationById(chatId));
  const messages = useAppSelector(selectMessagesByConversation(chatId));
  const { conversations, loadingMessagesByConversation } =
    useAppSelector(selectChatState);
  const loadingMessages = Boolean(loadingMessagesByConversation[chatId]);

  const [draft, setDraft] = useState("");
  const listRef = useRef<FlatList<TimelineItem>>(null);
  const previousCountRef = useRef(0);

  useEffect(() => {
    if (conversations.length === 0) {
      void dispatch(loadConversations());
    }
  }, [dispatch, conversations.length]);

  useEffect(() => {
    if (chatId) {
      void dispatch(loadMessages(chatId));
    }
  }, [dispatch, chatId]);

  const timeline = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = [];
    let lastDayKey = "";

    for (const message of messages) {
      const dayKey = getCalendarDayKey(message.createdAt);
      if (dayKey !== lastDayKey) {
        items.push({
          kind: "date",
          id: `date-${dayKey}`,
          label: formatDateSeparator(message.createdAt),
        });
        lastDayKey = dayKey;
      }
      items.push({ kind: "message", id: message.id, message });
    }
    return items;
  }, [messages]);

  useEffect(() => {
    if (messages.length > previousCountRef.current && previousCountRef.current > 0) {
      requestAnimationFrame(() => {
        listRef.current?.scrollToEnd({ animated: true });
      });
    }
    previousCountRef.current = messages.length;
  }, [messages.length]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(protected)/index");
    }
  };

  const handleSend = () => {
    if (!conversation) return;
    const parsed = messageDraftSchema.safeParse(draft);
    if (!parsed.success) return;

    setDraft("");
    void dispatch(
      sendLocalMessage({
        conversationId: conversation.id,
        senderId: MOCK_SELF_ID,
        recipientId: conversation.participant.id,
        body: parsed.data,
      }),
    );
  };

  const handleAttach = () => {
    Alert.alert(
      "Attachments",
      "Media and file attachments aren’t available yet.",
    );
  };

  const handleMenu = () => {
    if (!conversation) return;
    Alert.alert(
      conversation.participant.name,
      "Messages you compose here are stored locally as a preview until live messaging is connected.",
      [
        {
          text: conversation.isPinned ? "Unpin chat" : "Pin chat",
          onPress: () => {
            dispatch(togglePinConversationLocal(conversation.id));
          },
        },
        { text: "Close", style: "cancel" },
      ],
    );
  };

  if (!conversation) {
    return (
      <ScreenContainer edges={["top", "bottom"]}>
        <ConversationHeader
          name="Conversation"
          isOnline={false}
          onBack={handleBack}
          onMenuPress={() => undefined}
        />
        <EmptyState
          title="Conversation not found"
          description="Return to your chats list to pick a conversation."
          actionLabel="Back to chats"
          onAction={handleBack}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={["top", "bottom"]} keyboardAvoiding>
      <ConversationHeader
        name={conversation.participant.name}
        image={conversation.participant.image}
        isOnline={conversation.participant.isOnline}
        onBack={handleBack}
        onMenuPress={handleMenu}
      />

      {loadingMessages && messages.length === 0 ? (
        <LoadingState />
      ) : (
        <FlatList
          ref={listRef}
          data={timeline}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) =>
            item.kind === "date" ? (
              <DateSeparator label={item.label} />
            ) : (
              <MessageBubble
                message={item.message}
                isOwn={item.message.senderId === MOCK_SELF_ID}
              />
            )
          }
          ListEmptyComponent={
            <EmptyState
              title="No messages yet"
              description={`Send a message to start chatting with ${conversation.participant.name}.`}
            />
          }
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
        />
      )}

      <MessageComposer
        value={draft}
        onChangeText={setDraft}
        onSend={handleSend}
        onAttachPress={handleAttach}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
});
