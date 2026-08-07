"use client";

import { useState, type FormEvent } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";

export default function AdminLogin() {
  const { login, error } = useAdminAuth();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    await login(password);
    setSubmitting(false);
  }

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-20">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-md border border-border bg-surface p-8 dark:bg-surface-dark"
      >
        <h1 className="text-2xl">Admin Login</h1>
        <p className="mt-1 text-sm text-ink-secondary">Karigari by Radha Rani dashboard</p>
        <div className="mt-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark"
            autoFocus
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
