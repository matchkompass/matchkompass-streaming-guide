// Nur der Lesezugriff auf die Datenbank, ohne das volle supabase-js: Dessen Anmeldeteil liest und
// schreibt schon beim Laden im Browser-Speicher. MatchStream hat keine Konten und speichert nichts auf dem Gerät.
import { PostgrestClient } from '@supabase/postgrest-js';
import type { Database } from './types';

export const SUPABASE_URL = "https://emgsdptbhoupocvvpogl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtZ3NkcHRiaG91cG9jdnZwb2dsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA4NzYyNjcsImV4cCI6MjA2NjQ1MjI2N30.VCqXbSuZZcYhY8TCp6DkHavEX_lEjSK8g4d63E0_MJk";

export const supabase = new PostgrestClient<Database>(`${SUPABASE_URL}/rest/v1`, {
  headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}` },
});
