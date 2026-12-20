"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { setUser } from "@/lib/history";
import { X, LogOut, Sparkles } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  currentUser: { name: string; email?: string; provider?: string } | null;
  onAuthChange: (user: { name: string; email?: string; provider?: string } | null) => void;
};

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.3-1.9 3l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
      />
      <path
        fill="#34A853"
        d="M6.6 14.3l-.9.7-2.5 2c1.6 3.1 4.9 5.2 8.8 5.2 2.7 0 4.9-.9 6.5-2.4l-3.1-2.4c-.9.6-2 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1z"
      />
      <path
        fill="#FBBC05"
        d="M3.2 7.1C2.4 8.6 2 10.2 2 12s.4 3.4 1.2 4.9l3.4-2.6C6.2 13.3 6 12.7 6 12s.2-1.3.6-1.9L3.2 7.1z"
      />
      <path
        fill="#4285F4"
        d="M12 5.8c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 2.7 14.7 1.8 12 1.8 8.1 1.8 4.8 3.9 3.2 7.1l3.4 2.6C7.2 7.5 9.4 5.8 12 5.8z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.7 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.8.9-3.5 2.2-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7s1.7.7 2.8.7c1.2 0 1.9-1 2.6-2 .8-1.2 1.1-2.3 1.1-2.4-.1 0-2.1-.8-2.1-3.2zM14.5 6.5c.6-.7 1-1.7.9-2.7-0.9.1-2 .6-2.6 1.3-.6.6-1.1 1.6-1 2.6 1 .1 2-.5 2.7-1.2z" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
      <path fill="#F25022" d="M2 2h9.5v9.5H2z" />
      <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" />
      <path fill="#00A4EF" d="M2 12.5h9.5V22H2z" />
      <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
    </svg>
  );
}

export function AuthDialog({
  open,
  onClose,
  currentUser,
  onAuthChange,
}: Props) {
  const [name, setName] = useState(currentUser?.name ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [mode, setMode] = useState<"social" | "local">("social");
  const [busy, setBusy] = useState<string | null>(null);

  if (!open) return null;

  function handleLocalSave() {
    if (!name.trim()) return;
    const user = {
      name: name.trim(),
      email: email.trim() || undefined,
      provider: "local",
    };
    setUser(user);
    onAuthChange(user);
    onClose();
  }

  function handleLogout() {
    setUser(null);
    onAuthChange(null);
    setName("");
    setEmail("");
    onClose();
  }

  /**
   * Social providers need real OAuth apps (Google Cloud, Apple Dev, Azure AD).
   * Until keys are configured this gives a polished flow + local profile fallback.
   */
  async function handleSocial(provider: "google" | "apple" | "microsoft") {
    setBusy(provider);
    // Placeholder: wire NextAuth / Clerk / Supabase here later
    await new Promise((r) => setTimeout(r, 600));
    const labels = {
      google: "Google User",
      apple: "Apple User",
      microsoft: "Microsoft User",
    } as const;
    const user = {
      name: labels[provider],
      email: `you@${provider === "microsoft" ? "outlook.com" : provider + ".com"}`,
      provider,
    };
    // For now we store a local profile so the rest of the app works.
    // Replace this block with real OAuth redirect once keys exist.
    setUser(user);
    onAuthChange(user);
    setBusy(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[400px] rounded-2xl border border-border/80 bg-card/95 shadow-2xl shadow-black/50 overflow-hidden">
        {/* Header accent */}
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />

        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {currentUser ? "Account" : "Welcome to NoteForge"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {currentUser
                      ? `Signed in as ${currentUser.name}`
                      : "Continue with your preferred account"}
                  </p>
                </div>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="shrink-0" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {currentUser ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-border/60 bg-muted/30 px-4 py-3 text-sm">
                <div className="font-medium">{currentUser.name}</div>
                {currentUser.email && (
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {currentUser.email}
                  </div>
                )}
                {currentUser.provider && (
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                    via {currentUser.provider}
                  </div>
                )}
              </div>
              <Button variant="outline" className="w-full gap-2" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          ) : mode === "social" ? (
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full h-11 justify-start gap-3 rounded-xl border-border/80 hover:bg-muted/50"
                disabled={!!busy}
                onClick={() => handleSocial("google")}
              >
                <GoogleIcon />
                <span className="flex-1 text-left font-medium">
                  {busy === "google" ? "Connecting…" : "Continue with Google"}
                </span>
              </Button>

              <Button
                variant="outline"
                className="w-full h-11 justify-start gap-3 rounded-xl border-border/80 hover:bg-muted/50"
                disabled={!!busy}
                onClick={() => handleSocial("apple")}
              >
                <AppleIcon />
                <span className="flex-1 text-left font-medium">
                  {busy === "apple" ? "Connecting…" : "Continue with Apple"}
                </span>
              </Button>

              <Button
                variant="outline"
                className="w-full h-11 justify-start gap-3 rounded-xl border-border/80 hover:bg-muted/50"
                disabled={!!busy}
                onClick={() => handleSocial("microsoft")}
              >
                <MicrosoftIcon />
                <span className="flex-1 text-left font-medium">
                  {busy === "microsoft" ? "Connecting…" : "Continue with Microsoft"}
                </span>
              </Button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border/60" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
                  <span className="bg-card px-3 text-muted-foreground">or</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMode("local")}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Continue with a local profile instead
              </button>

              <p className="text-[10px] text-center text-muted-foreground leading-relaxed pt-1">
                Real Google / Apple / Microsoft OAuth needs provider keys in
                Vercel env. Until then this stores a polished local profile so
                history still works.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">
                  Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-xl border border-input bg-background/80 px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-input bg-background/80 px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                />
              </div>
              <Button
                onClick={handleLocalSave}
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white"
                disabled={!name.trim()}
              >
                Save profile
              </Button>
              <button
                type="button"
                onClick={() => setMode("social")}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground"
              >
                ← Back to social login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
