/** Only public browser settings belong in the client build. Never fall back to server credentials. */
export function cloudBrowserDefines(env: Record<string, string | undefined>) {
  const keys = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"] as const;
  const missing = keys.filter((key) => !env[key]?.trim());
  if (missing.length) {
    throw new Error(`Lovable Cloud browser configuration is missing: ${missing.join(", ")}. Restore the managed Cloud connection before building.`);
  }
  return Object.fromEntries(keys.map((key) => [`import.meta.env.${key}`, JSON.stringify(env[key])]));
}