import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { Layout } from "./components/Layout";
import { useAuth } from "./hooks/useAuth";
import { ChatPage } from "./pages/ChatPage";
import { LoginPage } from "./pages/LoginPage";
import { WelcomePage } from "./pages/WelcomePage";

export default function App() {
  const { isAuthenticated, isInitializing } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<
    string | null
  >(null);

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-mono">
            Initializing...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <Layout
        selectedConversation={selectedConversation}
        onSelectConversation={setSelectedConversation}
      >
        {selectedConversation ? (
          <ChatPage
            otherPrincipalId={selectedConversation}
            onBack={() => setSelectedConversation(null)}
          />
        ) : (
          <WelcomePage />
        )}
      </Layout>
      <Toaster />
    </>
  );
}
