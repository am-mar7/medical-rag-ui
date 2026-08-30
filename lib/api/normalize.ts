import type { ConversationMessage } from '@/lib/store/useChatStore';

export function normalizeBackendMessage(m: any): ConversationMessage {
  const id = m?.id ? String(m.id) : `msg-${Date.now()}`;
  const sender = (m?.sender || m?.role || '').toString().toLowerCase();

  if (sender === 'user') {
    return { id, role: 'user', text: m.content ?? m.text ?? '' };
  }

  // assistant / system
  return {
    id,
    role: 'assistant',
    response: m?.metadata ?? undefined,
    isStreaming: false,
    streamingText: m.content ?? m.text ?? '',
  };
}

export function generateChatTitleFromQuery(query: string, maxLen = 48): string {
  if (!query) return 'New chat';
  const singleLine = query.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLen) return singleLine;
  return singleLine.slice(0, maxLen).trim() + '...';
}
