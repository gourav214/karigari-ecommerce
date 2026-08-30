"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";

export default function AdminLoginPage() {
  // useSearchParams() requires a Suspense boundary in the App Router, or
  // `next build` fails outright — this isn't optional/stylistic.
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[60vh] items-center justify-center py-20">
          <p className="text-ink-secondary">Loading…</p>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const { login, error, authenticated, checking } = useAdminAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const next = searchParams.get("next") || "/admin";

  // Already signed in (a valid session cookie from earlier) — skip
  // straight past the login form instead of making the person re-enter
  // their password.
  useEffect(() => {
    if (!checking && authenticated) router.replace(next);
  }, [checking, authenticated, next, router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    await login(email, password);
    setSubmitting(false);
    // On success `authenticated` flips true and the effect above handles
    // the redirect — nothing else to do here on the happy path.
  }

  if (checking) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-20">
        <p className="text-ink-secondary">Checking session…</p>
      </div>
    );
  }

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-20">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-[2px] border border-border bg-surface p-8 dark:bg-surface-dark"
      >
        <h1 className="text-2xl">Admin Login</h1>
        <p className="mt-1 text-sm text-ink-secondary">Karigari by Radha Rani dashboard</p>
        <div className="mt-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            autoFocus
            autoComplete="username"
          />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            autoComplete="current-password"
          />
        </div>
        {error && (
          <p className="mt-3 text-sm text-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full">
          {submitting ? "Checking…" : "Log In"}
        </button>
      </form>
    </div>
  );
}
