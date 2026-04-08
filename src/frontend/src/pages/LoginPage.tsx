import { Button } from "@/components/ui/button";
import { Lock, MessageSquareLock, Shield } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export function LoginPage() {
  const { login, isLoggingIn } = useAuth();

  return (
    <div
      className="flex h-screen bg-background items-center justify-center"
      data-ocid="login-page"
    >
      {/* Background texture */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.18_0_0)_0%,oklch(0.11_0_0)_70%)]" />

      <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center max-w-sm w-full">
        {/* Logo mark */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center shadow-elevated">
            <MessageSquareLock className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">
              Secure WhatsApp
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Private messaging on the Internet Computer
            </p>
          </div>
        </div>

        {/* Feature pills */}
        <div className="flex flex-col gap-2.5 w-full">
          {[
            { icon: Lock, label: "End-to-end encrypted on-chain" },
            { icon: Shield, label: "Identity verified by Internet Identity" },
            { icon: MessageSquareLock, label: "No phone number required" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 px-4 py-2.5 rounded bg-secondary border border-border"
            >
              <Icon className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="text-sm text-foreground text-left">{label}</span>
            </div>
          ))}
        </div>

        {/* Login CTA */}
        <Button
          size="lg"
          onClick={login}
          disabled={isLoggingIn}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-12 text-base transition-smooth"
          data-ocid="login-btn"
        >
          {isLoggingIn ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
              Connecting…
            </span>
          ) : (
            "Login with Internet Identity"
          )}
        </Button>

        <p className="text-xs text-muted-foreground">
          Your Principal ID is your address. Share it to receive messages.
        </p>
      </div>
    </div>
  );
}
