import { supabase } from '@/lib/supabase';
import { FunctionsHttpError } from '@supabase/supabase-js';

export interface ChatMessage {
  id: string;
  request_id: string;
  sender_id?: string | null;
  sender_type?: string | null;
  content?: string | null;
  body?: string | null;
  message?: string | null;
  image_url?: string | null;
  message_type?: 'text' | 'image' | 'location' | 'system' | string;
  created_at: string;
  is_read?: boolean;
  read_at?: string | null;
}

interface ChatHistoryResponse {
  data?: ChatMessage[] | { messages?: ChatMessage[] };
  messages?: ChatMessage[];
}

async function toChatError(error: unknown): Promise<Error> {
  if (error instanceof FunctionsHttpError) {
    if (error.context.status === 403) {
      return new Error('Chat access is not enabled for this admin account. The chat Edge Function must authorize admin roles.');
    }
    try {
      const body = await error.context.clone().json() as { error?: string; message?: string; details?: string };
      return new Error(body.error ?? body.message ?? body.details ?? error.message);
    } catch {
      return new Error(error.message);
    }
  }
  return error instanceof Error ? error : new Error('Chat request failed');
}

export async function getChatHistory(requestId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase.functions.invoke(
    `chat-messages?requestId=${encodeURIComponent(requestId)}`,
    { method: 'GET' }
  );
  if (error) throw await toChatError(error);

  const response = data as ChatHistoryResponse | ChatMessage[];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.messages)) return response.messages;
  if (Array.isArray(response.data)) return response.data;
  return response.data?.messages ?? [];
}

export async function sendChatMessage(requestId: string, content: string): Promise<ChatMessage | null> {
  const { data, error } = await supabase.functions.invoke('chat-messages', {
    body: { request_id: requestId, content, message_type: 'text' },
  });
  if (error) throw await toChatError(error);
  const response = data as { data?: ChatMessage; message?: ChatMessage } | ChatMessage;
  if ('id' in response) return response;
  return response.data ?? response.message ?? null;
}

export async function markChatRead(requestId: string): Promise<void> {
  const { error } = await supabase.functions.invoke('chat-messages/read', {
    method: 'PATCH',
    body: { request_id: requestId },
  });
  if (error) throw await toChatError(error);
}

export function subscribeToChat(requestId: string, onMessage: () => void): () => void {
  const channel = supabase
    .channel(`chat:${requestId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'chat_messages',
      filter: `request_id=eq.${requestId}`,
    }, onMessage)
    .subscribe();

  return () => { void supabase.removeChannel(channel); };
}