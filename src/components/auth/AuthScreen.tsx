"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { useAuth } from "@/components/providers/AuthProvider";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { toErrorMessage } from "@/lib/errors";
import { validateAuthForm, type FieldErrors } from "@/lib/validation";

type AuthScreenProps = {
  mode: "login" | "signup";
};

export function AuthScreen({ mode }: AuthScreenProps) {
  return (
    <GuestGuard>
      <AuthLayout mode={mode} />
    </GuestGuard>
  );
}

function AuthLayout({ mode }: AuthScreenProps) {
  const isSignup = mode === "signup";

  return (
    <main className="grid min-h-full flex-1 lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(145deg,#0f766e_0%,#115e59_42%,#14221e_100%)] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,#ffffff55,transparent_35%),radial-gradient(circle_at_80%_0%,#5eead455,transparent_28%),radial-gradient(circle_at_70%_80%,#99f6e455,transparent_30%)]" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-base font-semibold backdrop-blur">
              S
            </span>
            <div>
              <p className="text-sm font-medium text-teal-100">Stockroom</p>
              <p className="text-xs text-teal-50/80">Inventory for one workspace</p>
            </div>
          </div>
          <h1 className="mt-16 max-w-md text-4xl font-semibold tracking-tight">
            Keep stock counts clear and up to date.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-teal-50/90">
            Sign in to manage item quantities, categories, and stock status. Your inventory stays
            private to your account.
          </p>
        </div>
        <ul className="relative space-y-3 text-sm text-teal-50/90">
          <li className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            Email and password authentication with Firebase
          </li>
          <li className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            User-scoped Firestore inventory records
          </li>
          <li className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
            Add, update, search, and delete items from one dashboard
          </li>
        </ul>
      </aside>

      <section className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#d7ebe4,transparent_42%),linear-gradient(#f3f6f4,#eef4f1)]" />
        <div className="relative w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white">
              S
            </span>
            <div>
              <p className="text-sm font-medium text-accent">Stockroom</p>
              <p className="text-xs text-muted">Inventory management</p>
            </div>
          </div>
          <AuthCard mode={mode} isSignup={isSignup} />
        </div>
      </section>
    </main>
  );
}

function AuthCard({ mode, isSignup }: AuthScreenProps & { isSignup: boolean }) {
  const router = useRouter();
  const { signIn, signUp, initError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = validateAuthForm({
      email,
      password,
      confirmPassword,
      mode,
    });

    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      if (isSignup) {
        await signUp(result.email, result.password);
      } else {
        await signIn(result.email, result.password);
      }
      router.replace("/dashboard");
    } catch (error) {
      setFormError(toErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-card/95 p-6 shadow-[0_18px_50px_-28px_rgba(20,34,30,0.45)] backdrop-blur sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">
          {isSignup ? "Create your account" : "Welcome back"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {isSignup
            ? "Use your email and a password to start tracking inventory."
            : "Sign in with your email and password to open your inventory dashboard."}
        </p>
      </div>

      {initError ? (
        <div className="mb-4">
          <Alert>{initError}</Alert>
        </div>
      ) : null}

      {formError ? (
        <div className="mb-4">
          <Alert>{formError}</Alert>
        </div>
      ) : null}

      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
          placeholder="you@company.com"
          required
        />
        <div className="relative">
          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
            hint={isSignup ? "At least 6 characters." : undefined}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute top-8 right-3 rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-background hover:text-foreground"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {isSignup ? (
          <TextField
            label="Confirm password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={errors.confirmPassword}
            required
          />
        ) : null}
        <Button type="submit" disabled={submitting || Boolean(initError)} className="mt-2 w-full">
          {submitting ? "Please wait…" : isSignup ? "Create account" : "Log in"}
        </Button>
      </form>

      <p className="mt-5 text-sm text-muted">
        {isSignup ? "Already have an account?" : "Need an account?"}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-medium text-accent hover:text-accent-strong"
        >
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </div>
  );
}
