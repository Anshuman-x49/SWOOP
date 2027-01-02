import type { Conversation, Message } from "@/types/chat";

export const MOCK_SELF_ID = "mock-self";

function daysAgoAt(daysAgo: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export const INITIAL_MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-maya",
    participant: {
      id: "user-maya",
      name: "Maya Patel",
      image: null,
      isOnline: true,
    },
    lastMessage: {
      id: "msg-maya-4",
      body: "Great! 😊",
      senderId: MOCK_SELF_ID,
      createdAt: daysAgoAt(0, 9, 35),
      status: "read",
    },
    unreadCount: 2,
    isPinned: true,
  },
  {
    id: "conv-rohan",
    participant: {
      id: "user-rohan",
      name: "Rohan Das",
      image: null,
      isOnline: true,
    },
    lastMessage: {
      id: "msg-rohan-2",
      body: "Got it, thanks!",
      senderId: "user-rohan",
      createdAt: daysAgoAt(0, 8, 47),
    },
    unreadCount: 1,
    isPinned: false,
  },
  {
    id: "conv-aisha",
    participant: {
      id: "user-aisha",
      name: "Aisha Khan",
      image: null,
      isOnline: false,
    },
    lastMessage: {
      id: "msg-aisha-2",
      body: "Shared the notes with you.",
      senderId: "user-aisha",
      createdAt: daysAgoAt(1, 18, 12),
    },
    unreadCount: 0,
    isPinned: false,
  },
  {
    id: "conv-noah",
    participant: {
      id: "user-noah",
      name: "Noah Reed",
      image: null,
      isOnline: false,
    },
    lastMessage: {
      id: "msg-noah-2",
      body: "Let's catch up this week.",
      senderId: "user-noah",
      createdAt: daysAgoAt(3, 14, 5),
    },
    unreadCount: 0,
    isPinned: false,
  },
];

export const INITIAL_MOCK_MESSAGES: Record<string, Message[]> = {
  "conv-maya": [
    {
      id: "msg-maya-1",
      clientMessageId: "00000000-0000-4000-8000-000000000101",
      conversationId: "conv-maya",
      senderId: "user-maya",
      recipientId: MOCK_SELF_ID,
      body: "Hey! Are we still on for tonight?",
      createdAt: daysAgoAt(0, 9, 30),
      status: "read",
      deliveredAt: daysAgoAt(0, 9, 30),
    },
    {
      id: "msg-maya-2",
      clientMessageId: "00000000-0000-4000-8000-000000000102",
      conversationId: "conv-maya",
      senderId: MOCK_SELF_ID,
      recipientId: "user-maya",
      body: "Yes! Still good for 7?",
      createdAt: daysAgoAt(0, 9, 32),
      status: "read",
      deliveredAt: daysAgoAt(0, 9, 32),
    },
    {
      id: "msg-maya-3",
      clientMessageId: "00000000-0000-4000-8000-000000000103",
      conversationId: "conv-maya",
      senderId: "user-maya",
      recipientId: MOCK_SELF_ID,
      body: "Perfect! See you then.",
      createdAt: daysAgoAt(0, 9, 34),
      status: "read",
      deliveredAt: daysAgoAt(0, 9, 34),
    },
    {
      id: "msg-maya-4",
      clientMessageId: "00000000-0000-4000-8000-000000000104",
      conversationId: "conv-maya",
      senderId: MOCK_SELF_ID,
      recipientId: "user-maya",
      body: "Great! 😊",
      createdAt: daysAgoAt(0, 9, 35),
      status: "read",
      deliveredAt: daysAgoAt(0, 9, 35),
    },
  ],
  "conv-rohan": [
    {
      id: "msg-rohan-1",
      clientMessageId: "00000000-0000-4000-8000-000000000201",
      conversationId: "conv-rohan",
      senderId: MOCK_SELF_ID,
      recipientId: "user-rohan",
      body: "I pushed the latest designs to the shared folder.",
      createdAt: daysAgoAt(0, 8, 42),
      status: "delivered",
      deliveredAt: daysAgoAt(0, 8, 43),
    },
    {
      id: "msg-rohan-2",
      clientMessageId: "00000000-0000-4000-8000-000000000202",
      conversationId: "conv-rohan",
      senderId: "user-rohan",
      recipientId: MOCK_SELF_ID,
      body: "Got it, thanks!",
      createdAt: daysAgoAt(0, 8, 47),
      status: "delivered",
      deliveredAt: daysAgoAt(0, 8, 47),
    },
  ],
  "conv-aisha": [
    {
      id: "msg-aisha-1",
      clientMessageId: "00000000-0000-4000-8000-000000000301",
      conversationId: "conv-aisha",
      senderId: MOCK_SELF_ID,
      recipientId: "user-aisha",
      body: "Can you send over the summary from yesterday's call?",
      createdAt: daysAgoAt(1, 17, 50),
      status: "read",
      deliveredAt: daysAgoAt(1, 17, 51),
    },
    {
      id: "msg-aisha-2",
      clientMessageId: "00000000-0000-4000-8000-000000000302",
      conversationId: "conv-aisha",
      senderId: "user-aisha",
      recipientId: MOCK_SELF_ID,
      body: "Shared the notes with you.",
      createdAt: daysAgoAt(1, 18, 12),
      status: "read",
      deliveredAt: daysAgoAt(1, 18, 12),
    },
  ],
  "conv-noah": [
    {
      id: "msg-noah-1",
      clientMessageId: "00000000-0000-4000-8000-000000000401",
      conversationId: "conv-noah",
      senderId: "user-noah",
      recipientId: MOCK_SELF_ID,
      body: "Hey, hope the launch prep is going smoothly.",
      createdAt: daysAgoAt(3, 13, 55),
      status: "read",
      deliveredAt: daysAgoAt(3, 13, 56),
    },
    {
      id: "msg-noah-2",
      clientMessageId: "00000000-0000-4000-8000-000000000402",
      conversationId: "conv-noah",
      senderId: "user-noah",
      recipientId: MOCK_SELF_ID,
      body: "Let's catch up this week.",
      createdAt: daysAgoAt(3, 14, 5),
      status: "read",
      deliveredAt: daysAgoAt(3, 14, 5),
    },
  ],
};
