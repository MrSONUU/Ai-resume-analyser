import { isSupabaseConfigured, supabaseTables } from "./supabaseConfig";

export function getDatabaseStatus() {
  return {
    provider: "supabase",
    configured: isSupabaseConfigured(),
    tables: Object.values(supabaseTables),
  };
}

export const databaseFeatures = [
  "Persistent user accounts",
  "Resume storage per user",
  "Saved job descriptions",
  "Analysis report history",
  "Profile data for future auth integration",
];
