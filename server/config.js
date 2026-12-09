// Settings of the serverless functions, read from the environment (Vercel project settings, or
// .env.local during `npm run dev`). None of them is ever sent to the browser.

/**
 * @typedef {object} ServerConfig
 * @property {string} supabaseUrl   address of the Supabase project
 * @property {string} supabaseKey   public anon key; the functions call the same database functions as the browser
 * @property {string} resendKey     secret Resend API key
 * @property {string} resendUrl     Resend API address (changed only by the tests)
 * @property {string} fromEmail     sender address, must belong to a domain verified in Resend
 * @property {string} fromName      sender name shown in the inbox
 * @property {string} replyTo       optional reply-to address
 * @property {string} siteUrl       public address of the site, used in the links of the emails
 */

const trimSlash = (/** @type {string} */ value) => value.trim().replace(/\/+$/, '');

/**
 * @param {Record<string, string | undefined>} [env]
 * @returns {ServerConfig}
 */
export function readConfig(env = process.env) {
  return {
    supabaseUrl: trimSlash(env.SUPABASE_URL || env.VITE_SUPABASE_URL || ''),
    supabaseKey: (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim(),
    resendKey: (env.RESEND_API_KEY || '').trim(),
    resendUrl: trimSlash(env.RESEND_API_URL || 'https://api.resend.com'),
    fromEmail: (env.FROM_EMAIL || 'onboarding@resend.dev').trim(),
    fromName: (env.FROM_NAME || 'ReGift').replace(/[<>"\r\n]/g, '').trim() || 'ReGift',
    replyTo: (env.REPLY_TO_EMAIL || '').trim(),
    siteUrl: trimSlash(env.SITE_URL || ''),
  };
}
