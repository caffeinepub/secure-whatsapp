import { MessageSquareLock, ShieldCheck } from "lucide-react";

export function WelcomePage() {
  return (
    <div
      className="flex flex-col items-center justify-center h-full gap-5 px-8 text-center"
      data-ocid="welcome-page"
    >
      <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
        <MessageSquareLock className="w-8 h-8 text-primary" />
      </div>
      <div>
        <h2 className="font-display text-xl font-semibold text-foreground">
          Select a conversation
        </h2>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">
          Choose from the sidebar or start a new chat by entering a Principal
          ID.
        </p>
      </div>
      <div className="flex items-center gap-2 px-4 py-2 rounded bg-secondary border border-border">
        <ShieldCheck className="w-4 h-4 text-primary" />
        <span className="text-xs text-muted-foreground">
          All messages are stored on-chain and end-to-end secured
        </span>
      </div>
    </div>
  );
}
