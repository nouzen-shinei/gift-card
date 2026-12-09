// Calls a function of supabase/schema.sql through the Supabase REST interface, with the same anon
// key as the browser. The functions themselves check the tokens and limits.

import { HttpError } from './http.js';

/**
 * @param {import('./config.js').ServerConfig} config
 * @param {string} name
 * @param {Record<string, unknown>} args
 * @returns {Promise<any>} the JSON answer of the function (an object with "error" for expected failures)
 */
export async function callDatabase(config, name, args) {
  if (!config.supabaseUrl || !config.supabaseKey) throw new HttpError(503, 'database_not_configured');
  // A publishable key (sb_publishable_...) goes only in "apikey"; the legacy anon key is a JWT and is
  // also sent as the bearer token.
  /** @type {Record<string, string>} */
  const headers = { apikey: config.supabaseKey, 'Content-Type': 'application/json' };
  if (config.supabaseKey.startsWith('eyJ')) headers.Authorization = `Bearer ${config.supabaseKey}`;
  let response;
  try {
    response = await fetch(`${config.supabaseUrl}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new HttpError(503, 'database_unavailable');
  }
  if (!response.ok) {
    console.error(`Database function ${name} answered ${response.status}`);
    throw new HttpError(502, 'database_error');
  }
  return response.json();
}
