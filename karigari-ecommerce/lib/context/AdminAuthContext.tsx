"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "karigari_admin_pw";

interface AdminAuthValue {
  authenticated: boolean;
  checking: boolean;
  error: string | null;
  login: (password: string) => Promise<void>;
  logout: () => void;
  authedFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [password, setPassword] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const verify = useCallback(async (pw: string) => {
    const res = await fetch("/api/admin/stats", { headers: { "x-admin-password": pw } });
    return res.ok;
  }, []);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.sessionStorage.getItem(STORAGE_KEY) : null;
    if (!stored) {
      setChecking(false);
      return;
    }
    verify(stored).then((ok) => {
      if (ok) {
        setPassword(stored);
        setAuthenticated(true);
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
      setChecking(false);
    });
  }, [verify]);

  const login = useCallback(
    async (pw: string) => {
      setError(null);
      const ok = await verify(pw);
      if (!ok) {
        setError("Incorrect password.");
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEY, pw);
      setPassword(pw);
      setAuthenticated(true);
    },
    [verify]
  );

  const logout = useCallback(() => {
    window.sessionStorage.removeItem(STORAGE_KEY);
    setPassword(null);
    setAuthenticated(false);
  }, []);

  const authedFetch = useCallback(
    (input: string, init: RequestInit = {}) =>
      fetch(input, {
        ...init,
        headers: { ...init.headers, "x-admin-password": password ?? "" }
      }),
    [password]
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
