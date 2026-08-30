"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

interface AdminAuthValue {
  authenticated: boolean;
  checking: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  authedFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Hard timeout fail-safe — same pattern already used in Reveal.tsx and
    // Stitch.tsx for the same underlying risk: anything gating a render on
    // an async condition with no escape hatch can hang forever if that
    // request never resolves for any reason (a stalled connection, a dev
    // server hiccup). This guarantees "Checking session…" can never be a
    // dead end — worst case, it resolves to "not authenticated" and shows
    // the login form, which is also the safe default to fail toward.
    let settled = false;
    const failSafe = setTimeout(() => {
      if (!settled) {
        settled = true;
        setAuthenticated(false);
        setChecking(false);
      }
    }, 5000);

    fetch("/api/admin/session")
      .then((res) => res.json())
      .then((data) => {
        if (settled) return; // the timeout already fired and moved on
        setAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => {
        if (!settled) setAuthenticated(false);
      })
      .finally(() => {
        if (!settled) {
          settled = true;
          setChecking(false);
        }
        clearTimeout(failSafe);
      });

    return () => clearTimeout(failSafe);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        setAuthenticated(true);
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Incorrect email or password.");
    } catch {
      setError("Could not reach the server — check your connection and try again.");
    }
  }, []);

  const logout = useCallback(() => {
    setAuthenticated(false);
    fetch("/api/admin/logout", { method: "POST" }).catch(() => {
      // Best-effort — the client-side state is already logged out either way.
    });
  }, []);

  // The session lives in an HttpOnly cookie the browser attaches
  // automatically to same-origin requests, so this no longer needs to
  // inject a password header — it's kept as a thin wrapper so existing
  // call sites don't need to change.
  const authedFetch = useCallback(
    (input: string, init: RequestInit = {}) => fetch(input, init),
    []
  );

  return (
    <AdminAuthContext.Provider value={{ authenticated, checking, error, login, logout, authedFetch }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
