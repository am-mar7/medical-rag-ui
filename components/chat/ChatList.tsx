'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useChatStore } from '@/lib/store/useChatStore';
import { getChats, createChat, pinChat, deleteChat, renameChat } from '@/lib/api/chats';
import NewChatModal from './NewChatModal';

export default function ChatList() {
  const { user } = useAuth();
  const chats = useChatStore((s) => s.chats);
  const selectedChatId = useChatStore((s) => s.selectedChatId);
  const addChat = useChatStore((s) => s.addChat);
  const setChats = useChatStore((s) => s.setChats);
  const selectChat = useChatStore((s) => s.selectChat);
  const removeMessagesForChat = useChatStore((s) => s.setMessagesForChat);
  const updateChatTitle = useChatStore((s) => s.updateChatTitle);

  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const [newChatModalOpen, setNewChatModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const res = await getChats();
        if (!mounted) return;
        const normalized = (res || []).map((c: any) => ({
          id: String(c.id),
          title: c.title || 'Untitled Chat',
          pinned: !!c.pinned,
          last_message_at: c.last_message_at,
        }));
        setChats(normalized);
      } catch (e) {
        console.warn('Failed to load chats', e);
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [user, setChats]);

  const handleNewChatClick = () => {
    if (user) {
      setNewChatModalOpen(true);
    } else {
      const id = `local-${Date.now()}`;
      addChat({ id, title: 'Untitled Chat' });
      selectChat(id);
    }
  };

  const confirmNewChat = async (title: string) => {
    const chatTitle = title.trim() || 'Untitled Chat';
    setCreating(true);
    try {
      const c = await createChat(chatTitle);
      if (c && c.id) {
        addChat({ id: String(c.id), title: c.title || chatTitle });
        selectChat(String(c.id));
      }
    } catch (e) {
      console.warn('createChat failed', e);
    } finally {
      setCreating(false);
      setNewChatModalOpen(false);
    }
  };

  const handlePin = async (chatId: string, pinned: boolean) => {
    if (user) {
      try {
        await pinChat(chatId, pinned);
        setChats(chats.map(c => c.id === chatId ? { ...c, pinned } : c));
      } catch (e) {
        console.warn('pin failed', e);
      }
    } else {
      setChats(chats.map(c => c.id === chatId ? { ...c, pinned } : c));
    }
  };

  const handleDelete = async (chatId: string) => {
    if (user) {
      try {
        await deleteChat(chatId);
        setChats(chats.filter(c => c.id !== chatId));
        removeMessagesForChat(chatId, []);
        if (selectedChatId === chatId) selectChat(null);
      } catch (e) {
        console.warn('delete failed', e);
      }
    } else {
      setChats(chats.filter(c => c.id !== chatId));
      removeMessagesForChat(chatId, []);
      if (selectedChatId === chatId) selectChat(null);
    }
  };

  const startEditing = (chatId: string, currentTitle: string) => {
    setEditingId(chatId);
    setEditValue(currentTitle === 'Untitled Chat' ? '' : currentTitle);
  };

  const commitEdit = async (chatId: string) => {
    const newTitle = editValue.trim() || 'Untitled Chat';
    setEditingId(null);
    updateChatTitle(chatId, newTitle);
    if (user && !chatId.startsWith('local-')) {
      try {
        await renameChat(chatId, newTitle);
      } catch (e) {
        console.warn('rename failed', e);
      }
    }
  };

  const cancelEdit = () => setEditingId(null);

  return (
    <div className="px-2">
      <div className="flex items-center justify-between mb-3">
        <button onClick={handleNewChatClick} className="rounded-md bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">+ New Chat</button>
        {loading && <span className="text-xs text-slate-400">Loading…</span>}
      </div>

      <div className="space-y-2">
        {chats.length === 0 ? (
          <div className="text-sm text-slate-400">No chats yet</div>
        ) : (
          chats.map((c) => (
            <div
              key={c.id}
              className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 ${selectedChatId === c.id ? 'bg-blue-50 border border-blue-100 text-blue-700' : 'hover:bg-slate-50'}`}
            >
              {editingId === c.id ? (
                <input
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={() => commitEdit(c.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); commitEdit(c.id); }
                    if (e.key === 'Escape') { e.preventDefault(); cancelEdit(); }
                  }}
                  placeholder="Untitled Chat"
                  className="flex-1 rounded-md border border-blue-300 bg-white px-2 py-1 text-sm text-slate-900 outline-none"
                />
              ) : (
                <button
                  onClick={() => selectChat(c.id)}
                  onDoubleClick={() => startEditing(c.id, c.title || 'Untitled Chat')}
                  className="text-left flex-1 truncate"
                  title="Double-click to rename"
                >
                  <div className="text-sm font-medium truncate">{c.title || 'Untitled Chat'}</div>
                  <div className="text-xs text-slate-400">{c.last_message_at ? new Date(c.last_message_at).toLocaleString() : ''}</div>
                </button>
              )}

              <div className="flex items-center gap-2">
                {editingId !== c.id && (
                  <button onClick={() => startEditing(c.id, c.title || 'Untitled Chat')} title="Rename chat" className="text-sm text-slate-400 hover:text-slate-700">✎</button>
                )}
                <button onClick={() => handlePin(c.id, !c.pinned)} title="Pin chat" className="text-sm text-slate-500 hover:text-slate-700">{c.pinned ? '📌' : '📍'}</button>
                <button onClick={() => handleDelete(c.id)} title="Delete chat" className="text-sm text-rose-500 hover:text-rose-700">🗑</button>
              </div>
            </div>
          ))
        )}
      </div>

      <NewChatModal
        isOpen={newChatModalOpen}
        onConfirm={confirmNewChat}
        onCancel={() => setNewChatModalOpen(false)}
        loading={creating}
      />
    </div>
  );
}