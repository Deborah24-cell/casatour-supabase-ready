import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createClient() {
  const { url, anonKey } = getSupabaseConfig();
  return createBrowserClient(url || "https://placeholder.supabase.co", anonKey || "placeholder-anon-key");
}
