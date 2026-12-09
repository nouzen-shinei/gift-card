// Dates and web addresses shown in the pages.

export function formatDateTime(value: string | Date) {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Value for <input type="datetime-local"> in the browser's time zone, e.g. 2026-11-20T18:30 */
export function toDateTimeLocal(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Adds https:// when the address has no protocol: "amazon.in/redeem" -> "https://amazon.in/redeem" */
export function normalizeUrl(url: string) {
  const trimmed = url.trim();
  if (trimmed === '' || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** True for http(s) addresses with a host name that contains a dot. */
export function isWebAddress(url: string) {
  try {
    const parsed = new URL(normalizeUrl(url));
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}
