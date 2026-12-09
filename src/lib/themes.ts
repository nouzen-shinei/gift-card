import type { GiftAnimation, GiftTheme } from '../types';

// Look of the gift page for each theme: a coloured header with an emoji and a matching border.
export const THEMES: Record<
  GiftTheme,
  { label: string; emoji: string; header: string; border: string; confetti: string[] }
> = {
  default: {
    label: 'Classic',
    emoji: '🎁',
    header: 'from-cyan-500/70 to-indigo-600/70',
    border: 'border-cyan-200/60',
    confetti: ['#22d3ee', '#818cf8', '#f0abfc', '#ffffff', '#facc15'],
  },
  birthday: {
    label: 'Birthday',
    emoji: '🎂',
    header: 'from-pink-500/80 to-purple-600/80',
    border: 'border-pink-200/70',
    confetti: ['#f472b6', '#c084fc', '#fde047', '#ffffff', '#fb7185'],
  },
  holiday: {
    label: 'Holiday',
    emoji: '🎄',
    header: 'from-emerald-600/80 to-red-600/80',
    border: 'border-emerald-200/70',
    confetti: ['#22c55e', '#ef4444', '#fde047', '#ffffff', '#16a34a'],
  },
  congratulations: {
    label: 'Congrats',
    emoji: '🎉',
    header: 'from-amber-500/80 to-orange-600/80',
    border: 'border-amber-200/70',
    confetti: ['#f59e0b', '#fbbf24', '#3b82f6', '#ffffff', '#f97316'],
  },
};

export const THEME_IDS = Object.keys(THEMES) as GiftTheme[];

export const ANIMATIONS: { id: GiftAnimation; label: string }[] = [
  { id: 'confetti', label: 'Confetti' },
  { id: 'fireworks', label: 'Fireworks' },
  { id: 'none', label: 'None' },
];
