import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { CreatedGift } from '../types';
import { CreatedGiftContext } from './createdGiftContext';

// The gift just created is kept in sessionStorage, so the share page survives a reload. The
// browser deletes it when the tab is closed, and "Create another gift" deletes it at once.
const KEY = 'regift:created-gift';

function load(): CreatedGift | null {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (!saved) return null;
    const gift = JSON.parse(saved) as CreatedGift;
    return gift && typeof gift.id === 'string' && typeof gift.manageToken === 'string' ? gift : null;
  } catch {
    return null;
  }
}

export function CreatedGiftProvider({ children }: { children: ReactNode }) {
  const [createdGift, setCreatedGift] = useState<CreatedGift | null>(load);

  const rememberGift = useCallback((gift: CreatedGift) => {
    setCreatedGift(gift);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(gift));
    } catch {
      // storage not available (private mode): the gift stays in memory only
    }
  }, []);

  const forgetGift = useCallback(() => {
    setCreatedGift(null);
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      // nothing to remove
    }
  }, []);

  const value = useMemo(() => ({ createdGift, rememberGift, forgetGift }), [createdGift, rememberGift, forgetGift]);
  return <CreatedGiftContext.Provider value={value}>{children}</CreatedGiftContext.Provider>;
}
