import "server-only";

import { db } from "@/lib/db";
import type { ChatMessage, ChatRole } from "@/schemas/chat.schema";

/** The whole conversation about a case, oldest first. */
export async function listCaseMessages(
  quoteId: string,
): Promise<ChatMessage[]> {
  const messages = await db.caseMessage.findMany({
    where: { quoteId },
    orderBy: [{ sentAt: "asc" }, { id: "asc" }],
    include: { sender: { select: { role: true } } },
  });
  return messages.map(({ id, text, sentAt, sender }) => ({
    id,
    text,
    sentAt: sentAt.toISOString(),
    from: (sender.role === "AGENT"
      ? "AGENT"
      : "UNDERWRITER") satisfies ChatRole,
  }));
}

export async function insertCaseMessage(
  quoteId: string,
  senderId: string,
  text: string,
): Promise<void> {
  await db.caseMessage.create({ data: { quoteId, senderId, text } });
}
