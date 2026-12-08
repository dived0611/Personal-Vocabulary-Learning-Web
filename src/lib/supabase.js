import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Returns null if env vars aren't set — the app falls back to localStorage only
export const supabase = (url && key && !url.startsWith('your_')) ? createClient(url, key) : null;
