import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { MessageSquarePlus, Search, Trash2, UserCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Conversation } from "../backend.d.ts";
import { useAuth } from "../hooks/useAuth";
import { useConversations, useDeleteConversation } from "../hooks/useMessages";
import type { UIConversation } from "../types";

interface SidebarProps {
  selectedConversation: string | null;
  onSelectConversation: (principalId: string | null) => void;
}

function mapConversations(
  convs: Conversation[],
  myPrincipal: string,
): UIConversation[] {
  return convs
    .map((c) => {
      const other = c.participants.find((p) => p.toText() !== myPrincipal);
      const otherText = other?.toText() ?? "unknown";
      return {
        id: c.id,
        otherPrincipal: otherText,
        displayName: shortenPrincipal(otherText),
        lastMessage: c.lastMessage?.content,
        lastUpdated: c.lastUpdated,
        unread: false,
      };
    })
    .sort((a, b) => Number(b.lastUpdated - a.lastUpdated));
}

function shortenPrincipal(p: string) {
  if (p.length <= 14) return p;
  return `${p.slice(0, 8)}...${p.slice(-4)}`;
}

function formatTime(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  try {
    return formatDistanceToNow(new Date(ms), { addSuffix: true });
  } catch {
    return "";
  }
}

export function Sidebar({
  selectedConversation,
  onSelectConversation,
}: SidebarProps) {
  const { principalId } = useAuth();
  const { data: conversations, isLoading } = useConversations();
  const deleteConversation = useDeleteConversation();

  const [search, setSearch] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newRecipient, setNewRecipient] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const uiConversations: UIConversation[] =
    conversations && principalId
      ? mapConversations(conversations, principalId)
      : [];

  const filtered = uiConversations.filter(
    (c) =>
      c.displayName.toLowerCase().includes(search.toLowerCase()) ||
      c.otherPrincipal.toLowerCase().includes(search.toLowerCase()),
  );

  function handleStartNewChat() {
    const trimmed = newRecipient.trim();
    if (!trimmed) return;
    try {
      // ICP Principal format: groups of 5 alphanumeric chars (a-z0-9) separated by hyphens
      // e.g. "aaaaa-bbbbb-ccccc-ddddd-eai" — at least 2 segments, each 3-5 chars
      const principalRegex = /^[a-z0-9]{3,5}(-[a-z0-9]{3,5})+$/;
      if (!principalRegex.test(trimmed))
        throw new Error("Invalid Principal ID");
      setNewChatOpen(false);
      setNewRecipient("");
      onSelectConversation(trimmed);
    } catch {
      toast.error("Invalid Principal ID format");
    }
  }

  function handleDeleteConversation(otherPrincipal: string) {
    deleteConversation.mutate(otherPrincipal, {
      onSuccess: () => {
        toast.success("Conversation deleted");
        setDeleteTarget(null);
        if (selectedConversation === otherPrincipal) {
          onSelectConversation(null);
        }
      },
      onError: () => {
        toast.error("Failed to delete conversation");
        setDeleteTarget(null);
      },
    });
  }

  return (
    <>
      <aside
        className="w-72 flex-shrink-0 flex flex-col bg-sidebar border-r border-sidebar-border overflow-hidden"
        data-ocid="sidebar"
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-3 py-2.5 border-b border-sidebar-border">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Chats
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
            onClick={() => setNewChatOpen(true)}
            aria-label="New conversation"
            data-ocid="new-chat-btn"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="px-3 py-2 border-b border-sidebar-border">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="pl-8 h-8 text-xs bg-sidebar-accent border-sidebar-border focus-visible:ring-1 focus-visible:ring-ring"
              data-ocid="search-input"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div
          className="flex-1 overflow-y-auto scrollbar-thin"
          data-ocid="conversation-list"
        >
          {isLoading ? (
            <div className="p-3 space-y-2">
              {["sk1", "sk2", "sk3", "sk4", "sk5"].map((k) => (
                <div key={k} className="flex items-center gap-3 p-2">
                  <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-2.5 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center"
              data-ocid="empty-conversations"
            >
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                <MessageSquarePlus className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">
                  No conversations yet
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Start a new chat with a Principal ID
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="text-xs h-7"
                onClick={() => setNewChatOpen(true)}
                data-ocid="empty-new-chat-btn"
              >
                New Chat
              </Button>
            </div>
          ) : (
            <ul>
              {filtered.map((conv) => (
                <li key={conv.id}>
                  <button
                    type="button"
                    className={`w-full flex items-center gap-3 px-3 py-2.5 group transition-smooth hover:bg-sidebar-accent focus-visible:outline-none focus-visible:bg-sidebar-accent ${
                      selectedConversation === conv.otherPrincipal
                        ? "bg-primary/10 border-l-2 border-primary"
                        : "border-l-2 border-transparent"
                    }`}
                    onClick={() => onSelectConversation(conv.otherPrincipal)}
                    data-ocid={`conversation-item-${conv.id}`}
                  >
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center flex-shrink-0">
                      <UserCircle2 className="w-5 h-5 text-muted-foreground" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-sm font-medium text-foreground truncate">
                          {conv.displayName}
                        </span>
                        <span className="text-[10px] text-muted-foreground flex-shrink-0">
                          {formatTime(conv.lastUpdated)}
                        </span>
                      </div>
                      {conv.lastMessage && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {conv.lastMessage}
                        </p>
                      )}
                    </div>

                    {/* Delete action */}
                    <button
                      type="button"
                      className="opacity-0 group-hover:opacity-100 transition-smooth p-1 rounded hover:bg-destructive/20 hover:text-destructive ml-auto flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(conv.otherPrincipal);
                      }}
                      aria-label="Delete conversation"
                      data-ocid={`delete-conversation-${conv.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* New Chat Dialog */}
      <Dialog open={newChatOpen} onOpenChange={setNewChatOpen}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="new-chat-dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">New Conversation</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label
                htmlFor="recipient-id"
                className="text-sm text-muted-foreground"
              >
                Recipient Principal ID
              </Label>
              <Input
                id="recipient-id"
                value={newRecipient}
                onChange={(e) => setNewRecipient(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleStartNewChat()}
                placeholder="aaaaa-bbbbb-ccccc-ddddd-eai"
                className="font-mono text-sm bg-secondary border-input"
                data-ocid="recipient-input"
              />
              <p className="text-xs text-muted-foreground">
                Ask your contact for their Principal ID displayed in their app
                header.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setNewChatOpen(false)}
              data-ocid="new-chat-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleStartNewChat}
              disabled={!newRecipient.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="new-chat-submit"
            >
              Start Chat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="delete-dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              Delete Conversation
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this conversation? This action
            cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDeleteTarget(null)}
              data-ocid="delete-cancel"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                deleteTarget && handleDeleteConversation(deleteTarget)
              }
              disabled={deleteConversation.isPending}
              data-ocid="delete-confirm"
            >
              {deleteConversation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
