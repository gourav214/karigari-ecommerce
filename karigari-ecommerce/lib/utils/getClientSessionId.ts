"use client";

const STORAGE_KEY = "karigari_session_id";

/** Call this from client components before any cart/wishlist API call. */
export function getClientSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}
