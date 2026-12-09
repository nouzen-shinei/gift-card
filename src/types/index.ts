export type GiftType = 'physical' | 'digital';
export type GiftTheme = 'default' | 'birthday' | 'holiday' | 'congratulations';
export type GiftAnimation = 'confetti' | 'fireworks' | 'none';

// ready: can be unwrapped now; scheduled: not yet available; opened: already unwrapped once;
// expired: the link is older than 7 days; locked: too many wrong passwords.
export type GiftStatus = 'ready' | 'scheduled' | 'opened' | 'expired' | 'locked';

/** What the creator enters in the form. Sent once to create_gift. */
export interface GiftDraft {
  type: GiftType;
  store: string;
  cardNumber?: string;
  pin?: string;
  code?: string;
  amount?: string;
  redeemLink?: string;
  senderName: string;
  senderEmail: string;
  recipientName: string;
  recipientEmail?: string;
  message: string;
  theme: GiftTheme;
  animation: GiftAnimation;
  password?: string;
  /** ISO 8601 time, or undefined for "available at once" */
  scheduledFor?: string;
}

/** The gift the creator has just made. Kept in sessionStorage for the share and preview pages. */
export interface CreatedGift {
  id: string;
  manageToken: string;
  expiresAt: string;
  scheduledFor: string | null;
  draft: GiftDraft;
}

/** Answer of get_gift: what the gift page may show before unwrapping. */
export interface PublicGift {
  id: string;
  status: GiftStatus;
  type: GiftType;
  store: string | null;
  message: string | null;
  senderName: string;
  recipientName: string;
  hasPassword: boolean;
  theme: GiftTheme;
  animation: GiftAnimation;
  scheduledFor: string | null;
  expiresAt: string;
  serverTime: string;
}

/** The card details, returned only by unwrap_gift. */
export interface GiftDetails {
  id: string;
  type: GiftType;
  store: string;
  cardNumber: string | null;
  pin: string | null;
  code: string | null;
  amount: string | null;
  redeemLink: string | null;
  message: string;
  senderName: string;
  recipientName: string;
  theme: GiftTheme;
  animation: GiftAnimation;
  openedAt: string | null;
}

export interface UnwrapResult {
  gift: GiftDetails;
  unwrapToken: string;
}
