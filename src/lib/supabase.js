import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create a client — will fail at runtime if env vars are not set,
// but won't crash the build process
let supabase;

try {
  if (supabaseUrl && supabaseUrl.startsWith('http')) {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  } else {
    // During build or if env vars are not configured, create a dummy
    console.warn('Supabase URL not configured. Set NEXT_PUBLIC_SUPABASE_URL in .env.local');
    supabase = createClient('https://placeholder.supabase.co', 'placeholder');
  }
} catch (e) {
  console.warn('Failed to initialize Supabase client:', e.message);
  supabase = createClient('https://placeholder.supabase.co', 'placeholder');
}

export { supabase };
