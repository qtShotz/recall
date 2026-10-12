"use client";

import { Eye, EyeOff, Lock, NotebookPen } from "lucide-react";
import { useState } from "react";
import { APP_NAME, APP_TAGLINE } from "@/config";
import { isValidEmail, type SignInProvider } from "@/domain/auth";
import { useDemo } from "@/hooks/useDemo";
import { inputClass } from "./BottomSheet";
import { MockBadge } from "./MockBadge";

/**
 * MOCK: the demo sign-in. Any email and password, or either provider, signs
 * in as the demo owner. Shown on every launch while "Intro and sign-in on
 * launch" is on in the demo menu; sits under the intro cards.
 */
export function LoginScreen() {
  const { signedIn, loaded, signIn } = useDemo();
  const [email, setEmail] = useState("abe@school.edu");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<"password" | SignInProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!loaded || signedIn) return null;

  const submit = async () => {
    if (!isValidEmail(email)) {
      setError("That doesn't look like an email");
      return;
    }
    setError(null);
    setBusy("password");
    try {
      await signIn({ kind: "password", email, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't sign in");
    } finally {
      setBusy(null);
    }
  };

  const withProvider = async (provider: SignInProvider) => {
    setBusy(provider);
    setError(null);
    try {
      await signIn({ kind: "provider", provider });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't sign in");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
      className="absolute inset-0 z-[1240] flex flex-col overflow-y-auto bg-background px-5 pb-8 pt-10"
    >
      <div className="flex flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-[20px] bg-brand text-white shadow-[0_12px_28px_-10px_rgba(11,122,107,0.7)]">
          <NotebookPen aria-hidden className="size-8" strokeWidth={2} />
        </span>
        <h1 id="login-title" className="mt-4 text-[30px] leading-tight">
          Welcome back
        </h1>
        <p className="mt-1 text-base text-muted">{APP_TAGLINE}</p>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="mt-7 flex flex-col gap-3"
      >
        <div>
          <label htmlFor="login-email" className="mb-1 block text-sm font-medium text-muted">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            placeholder="you@school.edu"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
            className={`${inputClass} bg-card shadow-card ring-1 ring-line/60`}
          />
        </div>
        <div>
          <label htmlFor="login-password" className="mb-1 block text-sm font-medium text-muted">
            Password <MockBadge what="any password works in the demo" />
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Anything works in the demo"
              className={`${inputClass} bg-card pr-12 shadow-card ring-1 ring-line/60`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-ink"
            >
              {showPassword ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
            </button>
          </div>
          {error && (
            <p id="login-error" role="alert" className="mt-1.5 text-sm text-[#B42318]">
              {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={busy !== null}
          className="mt-1 inline-flex min-h-13 items-center justify-center rounded-full bg-ink text-base font-bold text-white disabled:opacity-60"
        >
          {busy === "password" ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-muted">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="flex flex-col gap-2">
        <ProviderButton label="Continue with Apple" mark="A" busy={busy === "apple"} onClick={() => void withProvider("apple")} />
        <ProviderButton label="Continue with Google" mark="G" busy={busy === "google"} onClick={() => void withProvider("google")} />
      </div>

      <p className="mt-auto flex items-center justify-center gap-1.5 pt-6 text-center text-sm text-muted">
        <Lock aria-hidden className="size-3.5" />
        {APP_NAME} is a demo. Nothing you type here is sent anywhere.
      </p>
    </div>
  );
}

function ProviderButton({
  label,
  mark,
  busy,
  onClick,
}: {
  label: string;
  mark: string;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-card text-base font-bold text-ink shadow-card ring-1 ring-line/70 disabled:opacity-60"
    >
      <span aria-hidden className="flex size-6 items-center justify-center rounded-full bg-ink font-heading text-xs font-bold text-white">
        {mark}
      </span>
      {busy ? "Signing in…" : label}
    </button>
  );
}
