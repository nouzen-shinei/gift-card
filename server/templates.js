// The three emails of ReGift, each as HTML and plain text. Every value that comes from a user is
// escaped, so a name or message cannot add links or markup to the email.

/** @param {unknown} value */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Escaped text with line breaks kept. */
const paragraph = (/** @type {unknown} */ value) => escapeHtml(value).replace(/\r?\n/g, '<br>');

/**
 * @param {string | null | undefined} iso
 * @param {string} timeZone
 */
export function formatTime(iso, timeZone) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit',
    timeZone, timeZoneName: 'short',
  });
}

/**
 * @param {string} title
 * @param {string} body   HTML that is already escaped
 */
function layout(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#f4f4f8;font-family:Arial,Helvetica,sans-serif;color:#1f2937;line-height:1.6">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden">
    <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:28px;text-align:center;color:#ffffff">
      <div style="font-size:26px;font-weight:bold">🎁 ReGift</div>
    </div>
    <div style="padding:28px">${body}</div>
    <div style="padding:16px 28px;background:#f9fafb;color:#6b7280;font-size:12px;text-align:center">
      This email was sent by ReGift on behalf of the person named above. Gift card details can be viewed only once.
    </div>
  </div>
</body>
</html>`;
}

const button = (/** @type {string} */ href, /** @type {string} */ label) =>
  `<p style="text-align:center;margin:28px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:bold">${escapeHtml(label)}</a></p>`;

const quote = (/** @type {string} */ text) =>
  `<div style="border-left:4px solid #667eea;background:#f5f3ff;padding:12px 16px;margin:20px 0;font-style:italic">${paragraph(text)}</div>`;

/**
 * Email to the recipient with the link to the gift.
 * @param {{ recipientName: string, senderName: string, store?: string|null, message?: string|null, hasPassword: boolean,
 *           scheduledFor?: string|null, expiresAt: string }} gift
 * @param {string} link
 * @param {string} timeZone
 */
export function giftNotificationEmail(gift, link, timeZone) {
  const from = gift.store ? `a gift card for ${gift.store}` : 'a gift card';
  const opens = gift.scheduledFor ? formatTime(gift.scheduledFor, timeZone) : '';
  const expires = formatTime(gift.expiresAt, timeZone);
  const passwordNote = `${gift.senderName} protected this gift with a password and will tell you the password separately.`;

  const html = layout('You have received a gift', `
    <h1 style="font-size:22px;margin:0 0 12px">Hi ${escapeHtml(gift.recipientName)}!</h1>
    <p><strong>${escapeHtml(gift.senderName)}</strong> has sent you ${escapeHtml(from)}.</p>
    ${gift.message ? quote(gift.message) : ''}
    ${button(link, 'Unwrap your gift')}
    ${opens ? `<p>The gift opens on <strong>${escapeHtml(opens)}</strong>.</p>` : ''}
    ${gift.hasPassword ? `<p style="background:#fef3c7;padding:12px 16px;border-radius:8px">🔒 ${escapeHtml(passwordNote)}</p>` : ''}
    <p style="color:#6b7280;font-size:14px">The link is valid until ${escapeHtml(expires)}. If the button does not work, copy this address into your browser:<br>${escapeHtml(link)}</p>`);

  const text = [
    `Hi ${gift.recipientName}!`,
    '',
    `${gift.senderName} has sent you ${from}.`,
    gift.message ? `\n"${gift.message}"\n` : '',
    `Unwrap your gift: ${link}`,
    opens ? `The gift opens on ${opens}.` : '',
    gift.hasPassword ? passwordNote : '',
    `The link is valid until ${expires}.`,
  ].filter((line) => line !== '').join('\n');

  return { subject: `🎁 ${gift.senderName} sent you a gift`, html, text };
}

/**
 * Email with the card details, requested by the recipient after unwrapping.
 * @param {{ type: string, store: string, cardNumber?: string|null, pin?: string|null, code?: string|null, amount?: string|null,
 *           redeemLink?: string|null, message?: string|null, senderName: string }} gift
 * @param {string} name
 */
export function giftDetailsEmail(gift, name) {
  /** @type {[string, string][]} */
  const rows = [['Store', gift.store]];
  if (gift.amount) rows.push(['Balance', gift.amount]);
  if (gift.type === 'physical') {
    if (gift.cardNumber) rows.push(['Card number', gift.cardNumber]);
    if (gift.pin) rows.push(['PIN', gift.pin]);
  } else if (gift.code) {
    rows.push(['Gift card code', gift.code]);
  }
  const safeLink = gift.redeemLink && /^https?:\/\//i.test(gift.redeemLink) ? gift.redeemLink : '';

  const table = rows
    .map(([label, value]) => `<tr><td style="padding:8px 12px;color:#6b7280">${escapeHtml(label)}</td><td style="padding:8px 12px;font-family:Consolas,monospace;font-size:16px;font-weight:bold">${escapeHtml(value)}</td></tr>`)
    .join('');

  const html = layout('Your gift card details', `
    <h1 style="font-size:22px;margin:0 0 12px">Hi ${escapeHtml(name)}, here are your gift card details</h1>
    <p>A gift from <strong>${escapeHtml(gift.senderName)}</strong>.</p>
    <table style="width:100%;border-collapse:collapse;background:#f9fafb;border-radius:8px">${table}</table>
    ${safeLink ? button(safeLink, 'Redeem gift card') : ''}
    ${gift.message ? quote(gift.message) : ''}
    <p style="color:#6b7280;font-size:14px">Keep this email safe: the details cannot be shown again on the website.</p>`);

  const text = [
    `Hi ${name}, here are your gift card details.`,
    `A gift from ${gift.senderName}.`,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    safeLink ? `Redeem at: ${safeLink}` : '',
    gift.message ? `\n"${gift.message}"` : '',
    '',
    'Keep this email safe: the details cannot be shown again on the website.',
  ].filter((line) => line !== '').join('\n');

  return { subject: `Your ${gift.store} gift card details`, html, text };
}

/**
 * Email to the sender: the gift has been opened.
 * @param {{ senderName: string, recipientName: string, store: string, openedAt: string }} gift
 * @param {string} timeZone
 */
export function giftOpenedEmail(gift, timeZone) {
  const opened = formatTime(gift.openedAt, timeZone);
  const html = layout('Your gift was opened', `
    <h1 style="font-size:22px;margin:0 0 12px">Hi ${escapeHtml(gift.senderName)}!</h1>
    <p><strong>${escapeHtml(gift.recipientName)}</strong> opened your ${escapeHtml(gift.store)} gift card on ${escapeHtml(opened)}.</p>
    <p>Thank you for giving your unused gift card a second life.</p>`);
  const text = `Hi ${gift.senderName}!\n\n${gift.recipientName} opened your ${gift.store} gift card on ${opened}.\n\nThank you for giving your unused gift card a second life.`;
  return { subject: `🎉 ${gift.recipientName} opened your gift`, html, text };
}
