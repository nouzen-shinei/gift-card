import { database } from './supabase';
import type { GiftDraft, PublicGift, UnwrapResult } from '../types';

/** An expected failure, for example a wrong password. `code` is the error code of the database. */
export class GiftApiError extends Error {
  code: string;
  field?: string;
  attemptsLeft?: number;

  constructor(code: string, message: string, extra: { field?: string; attemptsLeft?: number } = {}) {
    super(message);
    this.name = 'GiftApiError';
    this.code = code;
    this.field = extra.field;
    this.attemptsLeft = extra.attemptsLeft;
  }
}

const MESSAGES: Record<string, string> = {
  not_found: 'This gift does not exist. Please check the link.',
  opened: 'This gift has already been opened. Gift card details can be viewed only once.',
  expired: 'This gift link has expired. Links are valid for 7 days.',
  locked: 'This gift is locked because the password was entered wrongly too many times.',
  scheduled: 'This gift is not available yet.',
  wrong_password: 'Incorrect password. Please try again.',
  not_configured: 'The gift service is not configured. Add the Supabase settings to .env.local.',
  network: 'The gift service cannot be reached. Please check your connection and try again.',
};

type RpcAnswer = { error?: string; message?: string; field?: string; attemptsLeft?: number };

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  if (!database) {
    throw new GiftApiError('not_configured', MESSAGES.not_configured);
  }
  const { data, error } = await database.rpc(fn, args);
  if (error) {
    throw new GiftApiError('network', MESSAGES.network);
  }
  const answer = data as RpcAnswer | null;
  if (!answer || typeof answer !== 'object') {
    throw new GiftApiError('network', MESSAGES.network);
  }
  if (answer.error) {
    let message = answer.message ?? MESSAGES[answer.error] ?? 'Something went wrong. Please try again.';
    if (answer.error === 'wrong_password' && answer.attemptsLeft !== undefined) {
      message = `Incorrect password. ${answer.attemptsLeft} ${answer.attemptsLeft === 1 ? 'attempt' : 'attempts'} left.`;
    }
    throw new GiftApiError(answer.error, message, { field: answer.field, attemptsLeft: answer.attemptsLeft });
  }
  return data as T;
}

export function createGift(draft: GiftDraft) {
  return rpc<{ id: string; manageToken: string; expiresAt: string; scheduledFor: string | null }>(
    'create_gift',
    { p_gift: draft },
  );
}

export function getGift(id: string) {
  return rpc<PublicGift>('get_gift', { p_id: id });
}

export function unwrapGift(id: string, password?: string) {
  return rpc<UnwrapResult>('unwrap_gift', { p_id: id, p_password: password || null });
}
