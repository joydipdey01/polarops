import { headers } from 'next/headers';
import { createHash } from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';

/** Salted SHA-256 of the caller IP — we never store raw IPs. */
export function clientId(): string {
  const h = headers();
  const ip = (h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'unknown').trim();
  return createHash('sha256')
    .update(ip + (process.env.RATE_LIMIT_SALT || 'polarops'))
    .digest('hex')
    .slice(0, 32);
}

/**
 * Calls the Postgres function `rate_limit_hit`.
 * Returns remaining allowance (>= 0) or -1 when the limit is exceeded or on error (fail closed).
 */
export async function rateLimit(
  supabase: SupabaseClient,
  key: string,
  max: number,
  windowSeconds: number,
): Promise<number> {
  const { data, error } = await supabase.rpc('rate_limit_hit', {
    p_key: key.slice(0, 120),
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error || typeof data !== 'number') return -1;
  return data;
}
