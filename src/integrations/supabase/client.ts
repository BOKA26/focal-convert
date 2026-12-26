import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Adresse et clé publique : voir le fichier .env
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Ce site a son propre espace « billets » dans une base partagée
export const supabase = createClient<Database, "billets">(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  db: { schema: "billets" },
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
