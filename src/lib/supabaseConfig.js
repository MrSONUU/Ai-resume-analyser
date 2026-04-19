export const supabaseConfig = {
  url: import.meta.env.VITE_SUPABASE_URL || "",
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
};

export function isSupabaseConfigured() {
  return Boolean(supabaseConfig.url && supabaseConfig.anonKey);
}

export const supabaseTables = {
  profiles: "profiles",
  resumes: "resumes",
  jobDescriptions: "job_descriptions",
  analysisReports: "analysis_reports",
};
