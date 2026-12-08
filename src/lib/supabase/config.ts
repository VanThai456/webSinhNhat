export type SupabaseEnv = {
  anonKey: string;
  url: string;
};

export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { anonKey, url };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

