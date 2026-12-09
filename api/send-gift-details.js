// POST /api/send-gift-details  { id, unwrapToken, email, name, timeZone }
// Emails the card details to an address chosen by the person who has just unwrapped the gift.
// The unwrap token is valid for one hour and allows at most three emails.

import { callDatabase } from '../server/database.js';
import { createHandler, HttpError, isEmail, isToken, isUuid, readJson, sendJson } from '../server/http.js';
import { sendMail } from '../server/mailer.js';
import { giftDetailsEmail } from '../server/templates.js';

const STATUS = { not_found: 404, token_expired: 410, limit_reached: 429 };

export default createHandler(async (req, res, config) => {
  const body = await readJson(req);
  if (!isUuid(body.id) || !isToken(body.unwrapToken)) throw new HttpError(400, 'invalid_request');
  if (!isEmail(body.email)) throw new HttpError(400, 'invalid_email');
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
  if (!name) throw new HttpError(400, 'invalid_request');
  if (!config.resendKey) throw new HttpError(503, 'email_not_configured');

  const gift = await callDatabase(config, 'gift_details_for_email', { p_id: body.id, p_unwrap_token: body.unwrapToken });
  if (gift.error) {
    sendJson(res, STATUS[/** @type {keyof typeof STATUS} */ (gift.error)] ?? 400, { error: gift.error });
    return;
  }

  const email = giftDetailsEmail(gift, name);
  await sendMail(config, { to: String(body.email).trim(), ...email });
  sendJson(res, 200, { sent: true });
});
