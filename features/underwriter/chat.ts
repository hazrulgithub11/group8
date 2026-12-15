import type { ChatMessage, ChatMessageInput } from "@/schemas/chat.schema";

/**
 * Chat between the underwriter and the agent, one conversation per case.
 * In memory for now, so it resets when the server restarts. To go live, replace
 * these two function bodies with a message table.
 */
const store = globalThis as typeof globalThis & {
  underwriterChats?: Map<string, ChatMessage[]>;
};

function chats(): Map<string, ChatMessage[]> {
  store.underwriterChats ??= new Map();
  return store.underwriterChats;
}

export async function listMessages(caseId: string): Promise<ChatMessage[]> {
  return chats().get(caseId) ?? [];
}

/** Saves a message and returns the whole conversation, oldest first. */
export async function addMessage(
  caseId: string,
  message: ChatMessageInput,
): Promise<ChatMessage[]> {
  const messages = [
    ...(chats().get(caseId) ?? []),
    {
      ...message,
      id: crypto.randomUUID(),
      sentAt: new Date().toISOString(),
    },
  ];
  chats().set(caseId, messages);
  return messages;
}
