import { createContext, useContext } from 'react';
import type { CreatedGift } from '../types';

export interface CreatedGiftContextValue {
  /** The gift created in this browser tab, or null */
  createdGift: CreatedGift | null;
  rememberGift: (gift: CreatedGift) => void;
  forgetGift: () => void;
}

export const CreatedGiftContext = createContext<CreatedGiftContextValue | null>(null);

export function useCreatedGift() {
  const value = useContext(CreatedGiftContext);
  if (!value) {
    throw new Error('useCreatedGift must be used inside <CreatedGiftProvider>');
  }
  return value;
}
