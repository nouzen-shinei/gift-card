// Requests to the serverless email functions in api/. They send the emails with Resend; the
// browser never sees the Resend API key.

export class EmailApiError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'EmailApiError';
    this.code = code;
  }
}

const MESSAGES: Record<string, string> = {
  invalid_request: 'The request was not valid. Please reload the page and try again.',
  invalid_email: 'Please enter a valid email address.',
  not_found: 'This gift could not be found.',
  no_recipient_email: 'No recipient email was entered. Please share the link instead.',
  opened: 'The gift has already been opened.',
  expired: 'The gift link has expired.',
  locked: 'The gift is locked.',
  limit_reached: 'The email limit for this gift has been reached.',
  recipient_limit: 'Too many emails were sent to this address in the last hour. Please try again later.',
  token_expired: 'This page was opened more than an hour ago. Emailing the details is no longer possible.',
  already_sent: 'This email has already been sent.',
  email_not_configured: 'Email sending is not configured on the server.',
  send_failed: 'The email service could not send the email. Please try again later.',
};

export function timeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return 'UTC';
  }
}

async function post<T>(path: string, body: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, timeZone: timeZone() }),
    });
  } catch {
    throw new EmailApiError('network', 'The email service cannot be reached. Please try again.');
  }
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = typeof answer.error === 'string' ? answer.error : 'send_failed';
    throw new EmailApiError(code, MESSAGES[code] ?? MESSAGES.send_failed);
  }
  return answer as T;
}

/** Email the gift link to the recipient (scheduled if the gift has a delivery time). */
export function sendGiftEmail(id: string, manageToken: string) {
  return post<{ sent: boolean; scheduled: boolean; sendAt: string | null }>('/api/send-gift-email', {
    id,
    manageToken,
  });
}

/** Email the card details to the person who has just unwrapped the gift. */
export function sendGiftDetails(id: string, unwrapToken: string, email: string, name: string) {
  return post<{ sent: boolean }>('/api/send-gift-details', { id, unwrapToken, email, name });
}

/** Tell the sender that the gift has been opened. */
export function notifyGiftOpened(id: string, unwrapToken: string) {
  return post<{ sent: boolean }>('/api/gift-opened', { id, unwrapToken });
}
