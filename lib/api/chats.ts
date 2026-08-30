const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('medical_rag_token');
}

async function parseError(response: Response): Promise<never> {
  let message = `Request failed (${response.status})`;
  try {
    const body = await response.json();
    if (typeof body?.detail === 'string') message = body.detail;
    else if (typeof body?.message === 'string') message = body.message;
  } catch {}
  throw new Error(message);
}

export type ChatSummary = { id: string; title?: string; pinned?: boolean; last_message_at?: string };
export type BackendMessage = { id: string; chat_id?: string; sender: string; content: string; metadata?: any; created_at?: string };

export async function getChats(): Promise<ChatSummary[]> {
  const token = getAuthToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/chats`, { method: 'GET', headers });
  if (!res.ok) await parseError(res);
  return res.json();
}

export async function createChat(title?: string): Promise<ChatSummary> {
  const token = getAuthToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const body = title ? JSON.stringify({ title }) : JSON.stringify({});
  const res = await fetch(`${API_URL}/chats`, { method: 'POST', headers, body });
  if (!res.ok) await parseError(res);
  return res.json();
}

export async function getMessages(chatId: string): Promise<BackendMessage[]> {
  const token = getAuthToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/chats/${chatId}/messages`, { method: 'GET', headers });
  if (!res.ok) await parseError(res);
  return res.json();
}

export async function postMessage(chatId: string, payload: { sender: string; content: string; metadata?: any }): Promise<BackendMessage> {
  const token = getAuthToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/chats/${chatId}/messages`, { method: 'POST', headers, body: JSON.stringify(payload) });
  if (!res.ok) await parseError(res);
  return res.json();
}

export async function pinChat(chatId: string, pinned = true): Promise<void> {
  const token = getAuthToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/chats/${chatId}/pin?pinned=${pinned}`, { method: 'PATCH', headers });
  if (!res.ok) await parseError(res);
}

export async function deleteChat(chatId: string): Promise<void> {
  const token = getAuthToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/chats/${chatId}`, { method: 'DELETE', headers });
  if (!res.ok) await parseError(res);
}

export async function renameChat(chatId: string, title: string): Promise<void> {
  const token = getAuthToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/chats/${chatId}/rename?title=${encodeURIComponent(title)}`, { method: 'PATCH', headers });
  if (!res.ok) await parseError(res);
}