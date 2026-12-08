"use client";

import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "./supabase/client";
import { isSupabaseConfigured } from "./supabase/config";

export type AuthUser = {
  avatarUrl?: string;
  email: string;
  id: string;
  name: string;
};

export function mapSupabaseUser(user: User): AuthUser {
  const metadata = user.user_metadata ?? {};
  const rawName =
    typeof metadata.full_name === "string"
      ? metadata.full_name
      : typeof metadata.name === "string"
        ? metadata.name
        : "";
  const email = user.email ?? "";
  const fallbackName = email.includes("@") ? email.split("@")[0] : "Bạn";
  const avatarUrl =
    typeof metadata.avatar_url === "string"
      ? metadata.avatar_url
      : typeof metadata.picture === "string"
        ? metadata.picture
        : undefined;

  return {
    avatarUrl,
    email,
    id: user.id,
    name: rawName.trim() || fallbackName,
  };
}

export async function signOutSupabase() {
  if (!isSupabaseConfigured()) {
    return;
  }

  const supabase = createSupabaseBrowserClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
}

export function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "TM";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
