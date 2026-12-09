// POST /api/gift-opened  { id, unwrapToken, timeZone }
// Called by the gift page right after unwrapping: tells the sender, once, that the gift was opened.

import { callDatabase } from '../server/database.js';
import { createHandler, HttpError, isToken, isUuid, readJson, sendJson, timeZoneOf } from '../server/http.js';
import { sendMail } from '../server/mailer.js';
import { giftOpenedEmail } from '../server/templates.js';

const STATUS = { not_found: 404, token_expired: 410, already_sent: 409 };

export default createHandler(async (req, res, config) => {
  const body = await readJson(req);
  if (!isUuid(body.id) || !isToken(body.unwrapToken)) throw new HttpError(400, 'invalid_request');
  if (!config.resendKey) throw new HttpError(503, 'email_not_configured');

  const gift = await callDatabase(config, 'gift_opened_notice', { p_id: body.id, p_unwrap_token: body.unwrapToken });
  if (gift.error) {
    sendJson(res, STATUS[/** @type {keyof typeof STATUS} */ (gift.error)] ?? 400, { error: gift.error });
    return;
  }

  const email = giftOpenedEmail(gift, timeZoneOf(body.timeZone));
  await sendMail(config, { to: gift.senderEmail, ...email, idempotencyKey: `gift-opened-${gift.id}` });
  sendJson(res, 200, { sent: true });
});
