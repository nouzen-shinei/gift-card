// POST /api/send-gift-email  { id, manageToken, timeZone }
// Emails the gift link to the recipient. The address and the text come from the database, not from
// the request, so the function cannot be used to send other emails. A gift with a delivery time is
// scheduled at Resend for that time.

import { callDatabase } from '../server/database.js';
import { createHandler, HttpError, isToken, isUuid, readJson, sendJson, siteUrl, timeZoneOf } from '../server/http.js';
import { sendMail } from '../server/mailer.js';
import { giftNotificationEmail } from '../server/templates.js';

const STATUS = { not_found: 404, no_recipient_email: 400, opened: 409, expired: 409, locked: 409, limit_reached: 429, recipient_limit: 429 };

export default createHandler(async (req, res, config) => {
  const body = await readJson(req);
  if (!isUuid(body.id) || !isToken(body.manageToken)) throw new HttpError(400, 'invalid_request');
  if (!config.resendKey) throw new HttpError(503, 'email_not_configured');
  const site = siteUrl(req, config.siteUrl); // checked before the database counts the email

  const gift = await callDatabase(config, 'gift_notification', { p_id: body.id, p_manage_token: body.manageToken });
  if (gift.error) {
    sendJson(res, STATUS[/** @type {keyof typeof STATUS} */ (gift.error)] ?? 400, { error: gift.error });
    return;
  }

  // Resend needs a time in the future; a gift that opens within two minutes is sent at once.
  const opensAt = gift.scheduledFor ? new Date(gift.scheduledFor).getTime() : 0;
  const sendAt = opensAt > new Date(gift.serverTime).getTime() + 120_000 ? new Date(opensAt).toISOString() : null;

  const link = `${site}/gift/${gift.id}`;
  const email = giftNotificationEmail(gift, link, timeZoneOf(body.timeZone));
  await sendMail(config, { to: gift.recipientEmail, ...email, scheduledAt: sendAt ?? undefined });
  sendJson(res, 200, { sent: true, scheduled: sendAt !== null, sendAt });
});
