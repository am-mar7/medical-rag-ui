'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ConversationMessage =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; response?: any; isStreaming?: boolean; streamingText?: string };

export type ChatSummary = {
  id: string;
  title?: string;
  pinned?: boolean;
  last_message_at?: string;
  titlePending?: boolean;
};

type ChatState = {
  messages: ConversationMessage[];
  messagesByChat: Record<string, ConversationMessage[]>;
  chats: ChatSummary[];
  selectedChatId: string | null;
  dev: boolean;
  setMessages: (m: ConversationMessage[]) => void;
  addMessage: (m: ConversationMessage) => void;
  clearMessages: () => void;
  setDev: (v: boolean) => void;
  setChats: (c: ChatSummary[]) => void;
  addChat: (c: ChatSummary) => void;
  selectChat: (chatId: string | null) => void;
  setMessagesForChat: (chatId: string, messages: ConversationMessage[]) => void;
  setChatTitlePending: (chatId: string, pending: boolean) => void;
  updateChatTitle: (chatId: string, title: string) => void;
};

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      messagesByChat: {},
      chats: [],
      selectedChatId: null,
      dev: false,
      setMessages: (m: ConversationMessage[]) => {
        const sid = get().selectedChatId;
        if (sid) {
          set((s: ChatState) => ({
            messages: m,
            messagesByChat: { ...s.messagesByChat, [sid]: m },
          }));
        } else {
          set({ messages: m });
        }
      },
      addMessage: (m: ConversationMessage) => {
        const sid = get().selectedChatId;
        if (sid) {
          set((s: ChatState) => {
            const updated = [...(s.messagesByChat[sid] || s.messages), m];
            return { messages: updated, messagesByChat: { ...s.messagesByChat, [sid]: updated } } as any;
          });
        } else {
          set((s: ChatState) => ({ messages: [...s.messages, m] }));
        }
      },
      clearMessages: () => {
        const sid = get().selectedChatId;
        if (sid) {
          set((s: ChatState) => ({ messages: [], messagesByChat: { ...s.messagesByChat, [sid]: [] } }));
        } else {
          set({ messages: [] });
        }
      },
      setDev: (v: boolean) => set({ dev: v }),
      setChats: (c) => set({ chats: c }),
      addChat: (c) => set((s: ChatState) => ({ chats: [c, ...s.chats] })),
      selectChat: (chatId) => {
        const msgs = get().messagesByChat[chatId || ''] || [];
        set({ selectedChatId: chatId, messages: msgs });
      },
      setMessagesForChat: (chatId, messages) => set((s: ChatState) => ({ messagesByChat: { ...s.messagesByChat, [chatId]: messages } })),
      setChatTitlePending: (chatId, pending) =>
        set((s: ChatState) => ({
          chats: s.chats.map((c) => (c.id === chatId ? { ...c, titlePending: pending } : c)),
        })),
      updateChatTitle: (chatId, title) =>
        set((s: ChatState) => ({
          chats: s.chats.map((c) => (c.id === chatId ? { ...c, title, titlePending: false } : c)),
        })),
    }),
    {
      name: 'medical-rag-store-v1',
    }
  )
);