import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Copy, LogOut, MessageSquareLock, Shield } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
  selectedConversation?: string | null;
  onSelectConversation?: (principalId: string | null) => void;
}

export function Layout({
  children,
  selectedConversation,
  onSelectConversation,
}: LayoutProps) {
  const { principalId, shortPrincipalId, isAuthenticated, logout } = useAuth();
  const [copied, setCopied] = useState(false);

  function copyPrincipalId() {
    if (!principalId) return;
    navigator.clipboard.writeText(principalId).then(() => {
      setCopied(true);
      toast.success("Principal ID copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <TooltipProvider>
      <div
        className="flex flex-col h-screen bg-background overflow-hidden"
        data-ocid="layout-root"
      >
        {/* Header */}
        <header className="flex-shrink-0 bg-card border-b border-border shadow-subtle z-20">
          <div className="flex items-center justify-between px-4 h-14">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-8 h-8 rounded bg-primary/20 border border-primary/30">
                <MessageSquareLock className="w-4 h-4 text-primary" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display font-bold text-sm text-foreground tracking-tight">
                  Secure WhatsApp
                </span>
                <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                  End-to-End Encrypted
                </span>
              </div>
            </div>

            {/* User info + actions */}
            {isAuthenticated && principalId && (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary border border-border">
                  <Shield className="w-3 h-3 text-primary flex-shrink-0" />
                  <span className="font-mono text-xs text-muted-foreground truncate max-w-[140px]">
                    {shortPrincipalId}
                  </span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={copyPrincipalId}
                        className="ml-0.5 p-0.5 rounded hover:bg-border transition-smooth focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        aria-label="Copy Principal ID"
                        data-ocid="copy-principal-btn"
                      >
                        <Copy
                          className={`w-3 h-3 ${copied ? "text-primary" : "text-muted-foreground"}`}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Copy Principal ID</p>
                    </TooltipContent>
                  </Tooltip>
                </div>

                <Separator orientation="vertical" className="h-5" />

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={logout}
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
                      aria-label="Log out"
                      data-ocid="logout-btn"
                    >
                      <LogOut className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Log out</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            )}
          </div>
        </header>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {isAuthenticated ? (
            <>
              <Sidebar
                selectedConversation={selectedConversation ?? null}
                onSelectConversation={onSelectConversation ?? (() => {})}
              />
              <main className="flex-1 flex flex-col overflow-hidden bg-background">
                {children}
              </main>
            </>
          ) : (
            <main className="flex-1 flex flex-col overflow-hidden bg-background">
              {children}
            </main>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
