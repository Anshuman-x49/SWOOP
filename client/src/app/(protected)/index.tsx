import React, { useEffect, useMemo } from "react";
import {
  Alert,
  Pressable,
  SectionList,
  StyleSheet,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageSquare, SquarePen } from "lucide-react-native";
import { ChatListItem } from "@/components/chat/ChatListItem";
import { SearchInput } from "@/components/chat/SearchInput";
import { AppText } from "@/components/ui/AppText";
import { Avatar } from "@/components/ui/Avatar";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateViews";
import { SwoopLogo } from "@/components/ui/SwoopLogo";
import { performSignOut } from "@/store";
import { selectAuthUser } from "@/store/authSlice";
import {
  loadConversations,
  markConversationReadLocal,
  selectChatState,
  setSearchQuery,
} from "@/store/chatSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { colors, radii, sizes, spacing } from "@/theme";
import type { Conversation } from "@/types/chat";

interface ChatSection {
  title: string;
  data: Conversation[];
}

export default function ChatsScreen() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const user = useAppSelector(selectAuthUser);
  const { conversations, searchQuery, loadingConversations, error } =
    useAppSelector(selectChatState);

  useEffect(() => {
    if (conversations.length === 0) {
      void dispatch(loadConversations());
    }
  }, [dispatch, conversations.length]);

  const sections = useMemo<ChatSection[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    const sorted = [...conversations]
      .filter((conv) => {
        if (!query) return true;
        const nameMatch = conv.participant.name.toLowerCase().includes(query);
        const bodyMatch =
          conv.lastMessage?.body.toLowerCase().includes(query) ?? false;
        return nameMatch || bodyMatch;
      })
      .sort((a, b) => {
        const timeA = a.lastMessage ? Date.parse(a.lastMessage.createdAt) : 0;
        const timeB = b.lastMessage ? Date.parse(b.lastMessage.createdAt) : 0;
        return timeB - timeA;
      });

    const pinned = sorted.filter((c) => c.isPinned);
    const recent = sorted.filter((c) => !c.isPinned);

    const grouped: ChatSection[] = [];
    if (pinned.length > 0) grouped.push({ title: "Pinned", data: pinned });
    if (recent.length > 0) grouped.push({ title: "Recent", data: recent });
    return grouped;
  }, [conversations, searchQuery]);

  const handleOpenConversation = (conversationId: string) => {
    dispatch(markConversationReadLocal(conversationId));
    router.push({
      pathname: "/(protected)/chat/[chatId]",
      params: { chatId: conversationId },
    });
  };

  const handleAccountMenu = () => {
    const title = user?.name?.trim() || "Account";
    const subtitle = user?.email ?? "";
    Alert.alert(title, subtitle, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () => {
          void performSignOut().then((res) => {
            if (!res.ok) {
              Alert.alert("Couldn't sign out", res.message);
            }
          });
        },
      },
    ]);
  };

  const handleNewChat = () => {
    Alert.alert(
      "New chat",
      "Starting new chats isn’t wired to the live backend yet. Showing preview conversations for now.",
    );
  };

  const header = (
    <View style={styles.listHeader}>
      <AppText variant="h1" style={styles.title}>
        Chats
      </AppText>
      <SearchInput
        value={searchQuery}
        onChangeText={(text) => dispatch(setSearchQuery(text))}
      />
    </View>
  );

  return (
    <ScreenContainer edges={["top"]}>
      <View style={styles.topBar}>
        <SwoopLogo size={32} showWordmark wordmarkSize={19} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Account menu"
          onPress={handleAccountMenu}
          hitSlop={6}
        >
          <Avatar
            name={user?.name || user?.email || "?"}
            uri={user?.image ?? null}
            size={sizes.avatarXs}
          />
        </Pressable>
      </View>

      {loadingConversations && conversations.length === 0 ? (
        <LoadingState message="Loading chats..." />
      ) : error && conversations.length === 0 ? (
        <ErrorState
          title="Couldn't load chats"
          message={error}
          onRetry={() => {
            void dispatch(loadConversations());
          }}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={header}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <AppText variant="captionMedium" color="textSecondary">
                {section.title}
              </AppText>
            </View>
          )}
          renderItem={({ item, index, section }) => (
            <ChatListItem
              conversation={item}
              onPress={handleOpenConversation}
              showDivider={index < section.data.length - 1}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <EmptyState
                icon={
                  <MessageSquare
                    size={32}
                    color={colors.textSecondary}
                    strokeWidth={1.75}
                  />
                }
                title={
                  searchQuery.trim() ? "No matching chats" : "No conversations yet"
                }
                description={
                  searchQuery.trim()
                    ? "Try searching with a different name or message."
                    : "Your recent conversations will appear here."
                }
              />
            </View>
          }
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(spacing.huge * 2, insets.bottom + 96) },
          ]}
        />
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start new chat"
        onPress={handleNewChat}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(spacing.xxl, insets.bottom + spacing.lg) },
          pressed && styles.fabPressed,
        ]}
      >
        <SquarePen size={22} color={colors.textOnAccent} strokeWidth={2} />
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  listHeader: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  title: {
    marginTop: spacing.xs,
  },
  sectionHeader: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  listContent: {
    flexGrow: 1,
  },
  emptyWrap: {
    flex: 1,
    paddingTop: spacing.huge,
  },
  fab: {
    position: "absolute",
    right: spacing.xl,
    width: sizes.fab,
    height: sizes.fab,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  fabPressed: {
    backgroundColor: colors.accentPressed,
  },
});
