import { z } from "zod";

export const MESSAGE_LIMIT = 1000;

export const chatRoleSchema = z.enum(["UNDERWRITER", "AGENT"]);

export const chatMessageSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write a message first")
    .max(MESSAGE_LIMIT, `Keep it under ${MESSAGE_LIMIT} characters`),
});

export type ChatRole = z.infer<typeof chatRoleSchema>;
export type ChatMessage = {
  id: string;
  from: ChatRole;
  text: string;
  sentAt: string;
};
