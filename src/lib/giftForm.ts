import type { GiftAnimation, GiftDraft, GiftTheme, GiftType } from '../types';
import { isWebAddress, normalizeUrl } from './format';

// The form keeps every field, including those of switched-off options. toDraft() decides what is
// sent, so a password or delivery time that was typed and then switched off is never used.
export interface GiftFormState {
  type: GiftType;
  store: string;
  cardNumber: string;
  pin: string;
  code: string;
  amount: string;
  redeemLink: string;
  senderName: string;
  senderEmail: string;
  recipientName: string;
  includeRecipientEmail: boolean;
  recipientEmail: string;
  message: string;
  theme: GiftTheme;
  animation: GiftAnimation;
  passwordProtect: boolean;
  password: string;
  scheduleDelivery: boolean;
  scheduledFor: string; // value of <input type="datetime-local">
}

export type FormErrors = Partial<Record<keyof GiftFormState, string>>;

export const EMPTY_FORM: GiftFormState = {
  type: 'physical',
  store: '',
  cardNumber: '',
  pin: '',
  code: '',
  amount: '',
  redeemLink: '',
  senderName: '',
  senderEmail: '',
  recipientName: '',
  includeRecipientEmail: true,
  recipientEmail: '',
  message: '',
  theme: 'default',
  animation: 'confetti',
  passwordProtect: false,
  password: '',
  scheduleDelivery: false,
  scheduledFor: '',
};

// The same limits as create_gift in supabase/schema.sql
export const LIMITS = {
  store: 80,
  cardNumber: 64,
  pin: 32,
  code: 200,
  amount: 40,
  redeemLink: 500,
  name: 80,
  message: 1000,
  passwordMin: 4,
  passwordMax: 64,
  scheduleMinMinutes: 5,
  scheduleMaxDays: 30,
};

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const isEmail = (value: string) => value.length <= 254 && EMAIL.test(value.trim());

/** The earliest and latest delivery time the form accepts. */
export function scheduleBounds(now = new Date()) {
  return {
    min: new Date(now.getTime() + LIMITS.scheduleMinMinutes * 60_000),
    max: new Date(now.getTime() + LIMITS.scheduleMaxDays * 24 * 3_600_000),
  };
}

export function validateCardStep(form: GiftFormState): FormErrors {
  const errors: FormErrors = {};
  const store = form.store.trim();
  if (!store) errors.store = 'Store name is required';
  else if (store.length > LIMITS.store) errors.store = `Use at most ${LIMITS.store} characters`;

  if (form.type === 'physical') {
    const number = form.cardNumber.trim();
    if (!number) errors.cardNumber = 'Card number is required';
    else if (number.length > LIMITS.cardNumber) errors.cardNumber = `Use at most ${LIMITS.cardNumber} characters`;
    if (form.pin.trim().length > LIMITS.pin) errors.pin = `Use at most ${LIMITS.pin} characters`;
  } else {
    const code = form.code.trim();
    if (!code) errors.code = 'Gift card code is required';
    else if (code.length > LIMITS.code) errors.code = `Use at most ${LIMITS.code} characters`;
  }
  if (form.amount.trim().length > LIMITS.amount) errors.amount = `Use at most ${LIMITS.amount} characters`;
  const link = form.redeemLink.trim();
  if (link && (!isWebAddress(link) || normalizeUrl(link).length > LIMITS.redeemLink)) {
    errors.redeemLink = 'Enter a valid web address, for example https://www.amazon.in/redeem';
  }
  return errors;
}

export function validatePeopleStep(form: GiftFormState): FormErrors {
  const errors: FormErrors = {};
  const senderName = form.senderName.trim();
  if (!senderName) errors.senderName = 'Your name is required';
  else if (senderName.length > LIMITS.name) errors.senderName = `Use at most ${LIMITS.name} characters`;
  if (!form.senderEmail.trim()) errors.senderEmail = 'Your email is required';
  else if (!isEmail(form.senderEmail)) errors.senderEmail = 'Please enter a valid email address';

  const recipientName = form.recipientName.trim();
  if (!recipientName) errors.recipientName = "Recipient's name is required";
  else if (recipientName.length > LIMITS.name) errors.recipientName = `Use at most ${LIMITS.name} characters`;
  if (form.includeRecipientEmail && !isEmail(form.recipientEmail)) {
    errors.recipientEmail = 'Please enter a valid recipient email address';
  }
  const message = form.message.trim();
  if (!message) errors.message = 'Please add a personal message';
  else if (message.length > LIMITS.message) errors.message = `Use at most ${LIMITS.message} characters`;
  return errors;
}

export function validateOptionsStep(form: GiftFormState, now = new Date()): FormErrors {
  const errors: FormErrors = {};
  if (form.passwordProtect) {
    const length = form.password.length;
    if (length === 0) errors.password = 'Password is required when password protection is enabled';
    else if (length < LIMITS.passwordMin || length > LIMITS.passwordMax) {
      errors.password = `Use ${LIMITS.passwordMin} to ${LIMITS.passwordMax} characters`;
    }
  }
  if (form.scheduleDelivery) {
    const time = new Date(form.scheduledFor);
    const { min, max } = scheduleBounds(now);
    if (!form.scheduledFor || Number.isNaN(time.getTime())) {
      errors.scheduledFor = 'Please select a delivery date and time';
    } else if (time < min) {
      errors.scheduledFor = `Choose a time at least ${LIMITS.scheduleMinMinutes} minutes from now`;
    } else if (time > max) {
      errors.scheduledFor = `Choose a time within the next ${LIMITS.scheduleMaxDays} days`;
    }
  }
  return errors;
}

/** The data sent to create_gift: only the fields of the chosen card type and of enabled options. */
export function toDraft(form: GiftFormState): GiftDraft {
  const optional = (value: string) => (value.trim() === '' ? undefined : value.trim());
  return {
    type: form.type,
    store: form.store.trim(),
    cardNumber: form.type === 'physical' ? optional(form.cardNumber) : undefined,
    pin: form.type === 'physical' ? optional(form.pin) : undefined,
    code: form.type === 'digital' ? optional(form.code) : undefined,
    amount: optional(form.amount),
    redeemLink: optional(normalizeUrl(form.redeemLink)),
    senderName: form.senderName.trim(),
    senderEmail: form.senderEmail.trim(),
    recipientName: form.recipientName.trim(),
    recipientEmail: form.includeRecipientEmail ? optional(form.recipientEmail) : undefined,
    message: form.message.trim(),
    theme: form.theme,
    animation: form.animation,
    password: form.passwordProtect ? form.password : undefined,
    scheduledFor: form.scheduleDelivery ? new Date(form.scheduledFor).toISOString() : undefined,
  };
}

/** Which step of the form contains a field (for errors reported by the server). */
export function stepOfField(field: string): 1 | 2 | 3 {
  if (['type', 'store', 'cardNumber', 'pin', 'code', 'amount', 'redeemLink'].includes(field)) return 1;
  if (['senderName', 'senderEmail', 'recipientName', 'recipientEmail', 'message'].includes(field)) return 2;
  return 3;
}
