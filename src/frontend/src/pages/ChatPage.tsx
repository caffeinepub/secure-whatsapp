import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Send, UserCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Message } from "../backend.d.ts";
import { useAuth } from "../hooks/useAuth";
import { useMessages, useSendMessage } from "../hooks/useMessages";

interface ChatPageProps {
  otherPrincipalId: string;
  onBack: () => void;
}

function formatTime(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function shortenPrincipal(p: string) {
  if (p.length <= 16) return p;
  return `${p.slice(0, 10)}...${p.slice(-4)}`;
}

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
}

function MessageBubble({ message, isMine }: MessageBubbleProps) {
  return (
    <div
      className={`flex ${isMine ? "justify-end" : "justify-start"} animate-message-appear`}
      data-ocid={`message-${message.id}`}
    >
      <div
        className={`max-w-[70%] px-3 py-2 shadow-message ${
          isMine ? "message-sent" : "message-received"
        }`}
      >
        <p className="text-sm break-words leading-relaxed">{message.content}</p>
        <span
          className={`text-[10px] mt-1 block text-right ${
            isMine ? "text-primary-foreground/70" : "text-muted-foreground"
          }`}
        >
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}

export function ChatPage({ otherPrincipalId, onBack }: ChatPageProps) {
  const { principalId } = useAuth();
  const { data: messages, isLoading } = useMessages(otherPrincipalId);
  const sendMessage = useSendMessage();
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll on new messages — no dep needed, runs after every render
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  // Focus input on mount
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  function handleSend() {
    const content = draft.trim();
    if (!content) return;

    setDraft("");
    sendMessage.mutate(
      { recipientPrincipalText: otherPrincipalId, content },
      {
        onError: () => toast.error("Failed to send message"),
      },
    );
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex flex-col h-full" data-ocid="chat-page">
      {/* Chat header */}
      <div className="flex-shrink-0 flex items-center gap-3 px-4 py-3 bg-card border-b border-border shadow-subtle">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 sm:hidden text-muted-foreground hover:text-foreground"
          onClick={onBack}
          aria-label="Back to conversations"
          data-ocid="back-btn"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>

        <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center flex-shrink-0">
          <UserCircle2 className="w-4 h-4 text-muted-foreground" />
        </div>

        <div className="flex flex-col min-w-0">
          <span className="text-sm font-semibold text-foreground truncate">
            {shortenPrincipal(otherPrincipalId)}
          </span>
          <span className="font-mono text-[10px] text-muted-foreground truncate hidden sm:block">
            {otherPrincipalId}
          </span>
        </div>
      </div>

      {/* Messages area */}
      <div
        className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-2"
        data-ocid="messages-area"
      >
        {isLoading ? (
          <div className="space-y-3">
            {["sk0", "sk1", "sk2", "sk3", "sk4", "sk5"].map((k, i) => (
              <div
                key={k}
                className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}
              >
                <Skeleton
                  className={`h-10 rounded-lg ${i % 3 === 0 ? "w-48" : "w-36"}`}
                />
              </div>
            ))}
          </div>
        ) : messages && messages.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-full gap-2 text-center"
            data-ocid="empty-messages"
          >
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
              <Send className="w-4 h-4 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              No messages yet — send the first one!
            </p>
          </div>
        ) : (
          <>
            {messages?.map((msg) => (
              <MessageBubble
                key={msg.id.toString()}
                message={msg}
                isMine={msg.sender.toText() === principalId}
              />
            ))}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 flex items-end gap-2 px-4 py-3 bg-card border-t border-border">
        <textarea
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          rows={1}
          className="flex-1 resize-none bg-secondary border border-input rounded text-sm text-foreground placeholder:text-muted-foreground px-3 py-2.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring max-h-32 scrollbar-thin leading-relaxed"
          style={{ minHeight: "42px" }}
          data-ocid="message-input"
          aria-label="Message input"
        />
        <Button
          type="button"
          size="icon"
          onClick={handleSend}
          disabled={!draft.trim() || sendMessage.isPending}
          className="h-[42px] w-[42px] bg-primary text-primary-foreground hover:bg-primary/90 flex-shrink-0 transition-smooth"
          aria-label="Send message"
          data-ocid="send-btn"
        >
          {sendMessage.isPending ? (
            <span className="w-4 h-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
