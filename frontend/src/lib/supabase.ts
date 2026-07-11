'use client';

import { createClient } from '@supabase/supabase-js';

function createSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    realtime: {
      params: { eventsPerSecond: 10 },
    },
  });
}

let _supabase: ReturnType<typeof createSupabaseClient> | null = null;

export function getSupabase() {
  if (!_supabase) {
    _supabase = createSupabaseClient();
  }
  return _supabase;
}
