// Small helpers for the serverless functions. They use only the plain Node.js request and response
// objects, so the same handlers run on Vercel, in the Vite development server and in the tests.

import { readConfig } from './config.js';

/** An answer with a status code and an error code for the browser. */
export class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} code
   */
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

const MAX_BODY = 10_000; // bytes

/**
 * Reads the JSON body. Vercel has usually parsed it already into req.body.
 * @param {import('node:http').IncomingMessage & { body?: unknown }} req
 * @returns {Promise<Record<string, unknown>>}
 */
export async function readJson(req) {
  let body = req.body;
  if (body === undefined) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY) throw new HttpError(413, 'body_too_large');
      chunks.push(chunk);
    }
    body = Buffer.concat(chunks).toString('utf8');
  }
  if (typeof body === 'string') {
    if (body.length > MAX_BODY) throw new HttpError(413, 'body_too_large');
    try {
      body = body === '' ? {} : JSON.parse(body);
    } catch {
      throw new HttpError(400, 'invalid_request');
    }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'invalid_request');
  return /** @type {Record<string, unknown>} */ (body);
}

/**
 * @param {import('node:http').ServerResponse} res
 * @param {number} status
 * @param {unknown} body
 */
export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

/**
 * The public address of the site for links in emails: SITE_URL, or the address of this request.
 * @param {import('node:http').IncomingMessage} req
 * @param {string} configured
 */
export function siteUrl(req, configured) {
  if (configured) return configured;
  const header = (/** @type {string} */ name) => String(req.headers[name] || '').split(',')[0].trim();
  const host = header('x-forwarded-host') || header('host');
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) throw new HttpError(400, 'invalid_request');
  const proto = header('x-forwarded-proto') === 'http' || host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https';
  return `${proto}://${host}`;
}

export const isUuid = (/** @type {unknown} */ value) =>
  typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export const isToken = (/** @type {unknown} */ value) => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);

export const isEmail = (/** @type {unknown} */ value) =>
  typeof value === 'string' && value.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());

/** A valid IANA time zone from the browser, or UTC. */
export function timeZoneOf(/** @type {unknown} */ value) {
  if (typeof value !== 'string' || value.length > 64) return 'UTC';
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return value;
  } catch {
    return 'UTC';
  }
}

/**
 * Turns an async function into a POST-only request handler with JSON errors.
 * @param {(req: any, res: import('node:http').ServerResponse, config: import('./config.js').ServerConfig) => Promise<void>} work
 */
export function createHandler(work) {
  /**
   * @param {any} req
   * @param {import('node:http').ServerResponse} res
   */
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      sendJson(res, 405, { error: 'method_not_allowed' });
      return;
    }
    try {
      await work(req, res, readConfig());
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(res, error.status, { error: error.code });
        return;
      }
      // Only the message is logged: never request bodies, tokens or keys.
      console.error('Request failed:', error instanceof Error ? error.message : String(error));
      sendJson(res, 500, { error: 'server_error' });
    }
  };
}
