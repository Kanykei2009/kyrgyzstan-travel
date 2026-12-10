/**
 * DEMO MODE is used whenever Supabase is not configured. No connection is attempted
 * and no fake client is created.
 */
export function getDataMode(): "demo" | "supabase" {
  return process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "supabase" : "demo";
}

export const isDemoMode = () => getDataMode() === "demo";
