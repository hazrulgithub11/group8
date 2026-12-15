import { z } from "zod";

export const MESSAGE_LIMIT = 1000;

export const chatMessageSchema = z.object({
  from: z.enum(["UNDERWRITER", "AGENT"]),
  text: z
    .string()
    .trim()
    .min(1, "Write a message first")
    .max(MESSAGE_LIMIT, `Keep it under ${MESSAGE_LIMIT} characters`),
});

export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type ChatRole = ChatMessageInput["from"];
export type ChatMessage = ChatMessageInput & { id: string; sentAt: string };
