"use client";

import { MessageCircle, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  MESSAGE_LIMIT,
  type ChatMessage,
  type ChatRole,
} from "@/schemas/chat.schema";

const POLL_MS = 2000;
const NAMES: Record<ChatRole, string> = {
  AGENT: "Agent",
  UNDERWRITER: "Underwriter",
};

const timeFormat = new Intl.DateTimeFormat("en-MY", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kuala_Lumpur",
});

/** Live chat about one case. `role` is the person using this screen. */
export function CaseChat({ caseId, role }: { caseId: string; role: ChatRole }) {
  const other = role === "AGENT" ? "underwriter" : "agent";
  const url = `/api/case-chat/${encodeURIComponent(caseId)}?as=${role}`;
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const log = useRef<HTMLDivElement>(null);
  /** Goes up on every send, so an older poll can't hide the new message. */
  const sends = useRef(0);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      const startedAt = sends.current;
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error("Chat request failed");
        const latest: ChatMessage[] = await response.json();
        if (stopped) return;
        if (startedAt === sends.current) setMessages(latest);
        setOffline(false);
      } catch {
        if (!stopped) setOffline(true);
      }
      if (!stopped) timer = setTimeout(poll, POLL_MS);
    }
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [url]);

  const count = messages?.length ?? 0;
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [count]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) throw new Error("Chat message failed");
      const latest: ChatMessage[] = await response.json();
      sends.current += 1;
      setMessages(latest);
      setText("");
    } catch {
      setError("Your message was not sent. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      id="case-chat"
      aria-label={`Chat with the ${other}`}
      className="scroll-mt-4 overflow-hidden rounded-lg border"
    >
      <h3 className="flex items-center gap-2 border-b bg-panel/55 px-4 py-3 text-sm font-semibold">
        <MessageCircle className="size-4 text-brand" aria-hidden="true" />
        Chat with the {other}
      </h3>
      <div
        ref={log}
        role="log"
        tabIndex={0}
        aria-label="Messages"
        className="h-56 space-y-3 overflow-y-auto p-4 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
      >
        {messages === null ? (
          <p className="text-sm text-muted-foreground">
            {offline ? "Could not load messages." : "Loading messages…"}
          </p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No messages yet. Ask the {other} about this case.
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.from === role;
            return (
              <div
                key={message.id}
                className={cn(
                  "flex flex-col",
                  mine ? "items-end" : "items-start",
                )}
              >
                <p
                  className={cn(
                    "max-w-[85%] rounded-xl px-3 py-2 text-sm break-words whitespace-pre-wrap",
                    mine ? "bg-brand text-white" : "bg-muted",
                  )}
                >
                  {message.text}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {mine ? "You" : NAMES[message.from]},{" "}
                  {timeFormat.format(new Date(message.sentAt))}
                </p>
              </div>
            );
          })
        )}
      </div>
      <form onSubmit={send} className="space-y-2 border-t p-3">
        <div className="flex gap-2">
          <Input
            aria-label={`Message to the ${other}`}
            placeholder={`Message the ${other}`}
            autoComplete="off"
            maxLength={MESSAGE_LIMIT}
            value={text}
            onChange={(event) => setText(event.target.value)}
            readOnly={sending}
          />
          <Button type="submit" disabled={sending || !text.trim()}>
            <Send aria-hidden="true" /> Send
          </Button>
        </div>
        {error || offline ? (
          <p role="alert" className="text-sm text-destructive">
            {error ?? "Connection lost. Trying again…"}
          </p>
        ) : null}
      </form>
    </section>
  );
}
