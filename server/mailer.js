// Sends one email with the Resend REST API (https://resend.com/docs/api-reference/emails/send-email).

import { HttpError } from './http.js';

/**
 * @param {import('./config.js').ServerConfig} config
 * @param {{ to: string, subject: string, html: string, text: string, scheduledAt?: string, idempotencyKey?: string }} email
 * @returns {Promise<string>} the id of the email at Resend
 */
export async function sendMail(config, email) {
  if (!config.resendKey) throw new HttpError(503, 'email_not_configured');
  /** @type {Record<string, unknown>} */
  const payload = {
    from: `${config.fromName} <${config.fromEmail}>`,
    to: [email.to],
    subject: email.subject.replace(/[\r\n]+/g, ' ').slice(0, 200),
    html: email.html,
    text: email.text,
  };
  if (config.replyTo) payload.reply_to = config.replyTo;
  if (email.scheduledAt) payload.scheduled_at = email.scheduledAt;

  /** @type {Record<string, string>} */
  const headers = { Authorization: `Bearer ${config.resendKey}`, 'Content-Type': 'application/json' };
  // The same key twice within 24 hours does not send a second email, for example after a retry.
  if (email.idempotencyKey) headers['Idempotency-Key'] = email.idempotencyKey;

  let response;
  try {
    response = await fetch(`${config.resendUrl}/emails`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new HttpError(502, 'send_failed');
  }
  /** @type {any} */
  const answer = await response.json().catch(() => ({}));
  if (!response.ok || typeof answer.id !== 'string') {
    console.error(`Resend answered ${response.status}: ${typeof answer.message === 'string' ? answer.message : 'no message'}`);
    throw new HttpError(502, 'send_failed');
  }
  return answer.id;
}
