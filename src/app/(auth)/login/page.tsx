"use client";

import { signIn } from "next-auth/react";
import { useState, useRef, useEffect, FormEvent } from "react";
import { Bot, Key, ArrowLeft, Check, AlertCircle, Eye, EyeOff } from "lucide-react";

type Step = "idle" | "checking" | "needsCredentials" | "saving" | "loggingIn";

export default function LoginPage() {
  const [step, setStep] = useState<Step>("idle");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const clientIdRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState(0);

  // When we enter needsCredentials step, focus the first input
  useEffect(() => {
    if (step === "needsCredentials") {
      clientIdRef.current?.focus();
    }
  }, [step]);

  const [redirectUrl, setRedirectUrl] = useState("");

  // Set the redirect URL on the client to avoid hydration mismatch
  useEffect(() => {
    setRedirectUrl(`${window.location.origin}/api/auth/callback/discord`);
  }, []);

  const handleLoginClick = async () => {
    setError("");

    // If we're showing the credential form, treat button as "Save & Continue"
    if (step === "needsCredentials") {
      await saveCredentials();
      return;
    }

    // Check if credentials are configured
    setStep("checking");
    try {
      const res = await fetch("/api/setup/status");
      const data = await res.json();

      if (data.configured) {
        // Credentials are set — go straight to Discord login
        setStep("loggingIn");
        await signIn("discord", { callbackUrl: "/dashboard" });
      } else {
        // Need to collect credentials
        setStep("needsCredentials");
        // Measure panel height after render for smooth transition
        requestAnimationFrame(() => {
          if (panelRef.current) {
            setPanelHeight(panelRef.current.scrollHeight);
          }
        });
      }
    } catch {
      setError("Could not reach the server. Is the dev server running?");
      setStep("idle");
    }
  };

  const saveCredentials = async () => {
    // Validate snowflake: 17-19 digits, ≤ 9223372036854775807
    const MAX_SNOWFLAKE = 9223372036854775807n;
    const isValidSnowflake = (v: string) => {
      if (!/^\d{17,19}$/.test(v)) return false;
      try { return BigInt(v) <= MAX_SNOWFLAKE; } catch { return false; }
    };

    if (!clientId.trim() || !isValidSnowflake(clientId.trim())) {
      setError("Client ID must be a valid 17-19 digit Discord snowflake (≤ 9223372036854775807).");
      return;
    }
    if (!clientSecret.trim() || clientSecret.trim().length < 10) {
      setError("Client Secret must be at least 10 characters.");
      return;
    }

    setStep("saving");
    setError("");

    try {
      const res = await fetch("/api/setup/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          DISCORD_CLIENT_ID: clientId.trim(),
          DISCORD_CLIENT_SECRET: clientSecret.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Failed to save credentials.");
        setStep("needsCredentials");
        return;
      }

      setSaved(true);
      // Brief pause so user sees the checkmark, then proceed
      setTimeout(async () => {
        setStep("loggingIn");
        await signIn("discord", { callbackUrl: "/dashboard" });
      }, 800);
    } catch {
      setError("Failed to save credentials. Check the server logs.");
      setStep("needsCredentials");
    }
  };

  const handleBack = () => {
    setStep("idle");
    setError("");
    setSaved(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && step === "needsCredentials") {
      saveCredentials();
    }
  };

  const isLoading = step === "checking" || step === "saving" || step === "loggingIn";
  const showCredentialPanel = step === "needsCredentials" || step === "saving";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="bg-surface rounded-2xl border border-border-subtle p-8 shadow-xl shadow-black/10 overflow-hidden transition-all duration-500">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-blurple flex items-center justify-center mb-4 shadow-lg shadow-blurple/25 transition-transform duration-500">
              {saved ? (
                <Check className="w-9 h-9 text-white animate-in" />
              ) : (
                <Bot className="w-9 h-9 text-white" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">Discord Assistant</h1>
            <p className="text-text-muted text-sm mt-1">Server Management Panel</p>
          </div>

          {/* Credential Panel — animates open/closed */}
          <div
            ref={panelRef}
            className="transition-all duration-500 ease-in-out overflow-hidden"
            style={{
              maxHeight: showCredentialPanel ? `${panelHeight || 300}px` : "0px",
              opacity: showCredentialPanel ? 1 : 0,
              marginBottom: showCredentialPanel ? "1.5rem" : "0",
            }}
          >
            <div className="space-y-4">
              {/* Back link */}
              <button
                onClick={handleBack}
                className="flex items-center gap-1.5 text-text-muted hover:text-text-secondary text-sm transition-colors"
                disabled={isLoading}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <p className="text-text-secondary text-sm leading-relaxed">
                Enter your Discord application credentials to continue.
                You can find these in the{" "}
                <a
                  href="https://discord.com/developers/applications"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-link hover:underline font-medium"
                >
                  Discord Developer Portal
                </a>{" "}
                → <span className="text-text-muted text-xs">OAuth2 → General</span>.
              </p>

              {/* Client ID */}
              <div>
                <label className="block text-text-secondary text-xs font-semibold mb-1.5 uppercase tracking-wide">
                  Client ID
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  <input
                    ref={clientIdRef}
                    type="text"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="1234567890123456789"
                    disabled={isLoading}
                    className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-blurple/30 focus:border-blurple transition-all disabled:opacity-50 font-mono"
                  />
                </div>
                <p className="text-text-muted text-[11px] mt-1.5">
                  17-19 digit number from your Discord application.
                </p>
              </div>

              {/* Client Secret */}
              <div>
                <label className="block text-text-secondary text-xs font-semibold mb-1.5 uppercase tracking-wide">
                  Client Secret
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  <input
                    type={showSecret ? "text" : "password"}
                    value={clientSecret}
                    onChange={(e) => setClientSecret(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="••••••••••••••••••••"
                    disabled={isLoading}
                    className="w-full pl-10 pr-10 py-2.5 bg-background border border-border rounded-lg text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-blurple/30 focus:border-blurple transition-all disabled:opacity-50 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors p-0.5"
                    tabIndex={-1}
                  >
                    {showSecret ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Redirect hint */}
              <div className="bg-background border border-border rounded-lg p-3.5">
                <p className="text-text-secondary text-xs font-semibold mb-1.5 uppercase tracking-wide">Redirect URL</p>
                <code className="text-blurple text-xs bg-surface px-2.5 py-1 rounded font-mono break-all">
                  {redirectUrl || "Loading..."}
                </code>
                <p className="text-text-muted text-[11px] mt-2">
                  Add this to the Redirects section in your Discord app&apos;s OAuth2 settings.
                </p>
              </div>
            </div>
          </div>

          {/* Error message */}
          <div
            className="transition-all duration-300 overflow-hidden"
            style={{
              maxHeight: error ? "3rem" : "0",
              opacity: error ? 1 : 0,
              marginBottom: error ? "1rem" : "0",
            }}
          >
            <div className="flex items-center gap-2 text-red bg-red-bg border border-red/20 rounded-lg px-3 py-2 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          </div>

          {/* Main CTA button */}
          <button
            onClick={handleLoginClick}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-lg bg-blurple hover:bg-blurple-hover text-white font-semibold text-base transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-blurple/25 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-blurple/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {step === "saving"
                  ? "Saving..."
                  : step === "loggingIn"
                  ? "Connecting..."
                  : "Checking..."}
              </>
            ) : step === "needsCredentials" ? (
              <>
                <Check className="w-5 h-5" />
                Save &amp; Continue
              </>
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.947 2.418-2.157 2.418z" />
                </svg>
                Login with Discord
              </>
            )}
          </button>

          <p className="text-text-muted text-xs text-center mt-6">
            You must have Administrator permissions in the server to access this panel.
          </p>
        </div>

        <p className="text-text-muted text-xs text-center mt-8">
          Self-hosted Discord Server Assistant v1.0.0
        </p>
      </div>
    </div>
  );
}
