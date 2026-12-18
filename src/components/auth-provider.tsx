"use client";

import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  mapSupabaseUser,
  signOutSupabase,
  type AuthUser,
} from "../lib/auth-store";
import { createSupabaseBrowserClient } from "../lib/supabase/client";
import { isSupabaseConfigured } from "../lib/supabase/config";

type AuthContextValue = {
  isConfigured: boolean;
  isLoading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  user: AuthUser | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchAuthUserWithProfile(
  supabaseUser: User,
): Promise<AuthUser> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return mapSupabaseUser(supabaseUser);
  }

  const { data } = await supabase
    .from("profiles")
    .select("is_upgraded, plan_tier")
    .eq("id", supabaseUser.id)
    .maybeSingle();

  return mapSupabaseUser(
    supabaseUser,
    data as { is_upgraded?: boolean; plan_tier?: string } | null,
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const isConfigured = isSupabaseConfigured();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(isConfigured);

  const refreshProfile = useCallback(async () => {
    if (!isConfigured) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setUser(null);
      return;
    }
    const enriched = await fetchAuthUserWithProfile(data.user);
    setUser(enriched);
  }, [isConfigured]);

  useEffect(() => {
    if (!isConfigured) {
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return;
    }

    let active = true;

    supabase.auth
      .getUser()
      .then(async ({ data }) => {
        if (!active) {
          return;
        }
        if (!data.user) {
          setUser(null);
          setIsLoading(false);
          return;
        }
        const enriched = await fetchAuthUserWithProfile(data.user);
        if (active) {
          setUser(enriched);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) {
        return;
      }
      if (!session?.user) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      void fetchAuthUserWithProfile(session.user).then((enriched) => {
        if (active) {
          setUser(enriched);
          setIsLoading(false);
        }
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [isConfigured]);

  async function handleSignOut() {
    await signOutSupabase();
    setUser(null);
  }

  return (
    <AuthContext
      value={{
        isConfigured,
        isLoading,
        refreshProfile,
        signOut: handleSignOut,
        user,
      }}
    >
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
