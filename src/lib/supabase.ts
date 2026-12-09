import { PostgrestClient } from '@supabase/postgrest-js';

// The public project address and the publishable key (sb_publishable_...) or the legacy "anon" key.
// Both may be visible in the browser: the database only allows the functions in
// supabase/schema.sql, never direct access to the table.
const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const isBackendConfigured = url !== '' && anonKey !== '';

// Publishable keys are not JWTs and belong only in the "apikey" header; the legacy anon key (a JWT
// starting with "eyJ") is also sent as the bearer token, as Supabase expects for it.
const headers: Record<string, string> = { apikey: anonKey };
if (anonKey.startsWith('eyJ')) headers.Authorization = `Bearer ${anonKey}`;

// The app needs only database functions, so it uses the small PostgREST client of Supabase
// instead of the complete supabase-js (which adds login, storage and realtime). No client is
// created without a configuration, so the pages can explain the problem instead of failing.
export const database = isBackendConfigured
  ? new PostgrestClient(`${url}/rest/v1`, { headers })
  : null;
