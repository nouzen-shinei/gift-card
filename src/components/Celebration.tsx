import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';
import type { GiftAnimation } from '../types';

function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

// Positions of the fireworks bursts as fractions of the window, launched one after another.
const BURSTS = [
  { x: 0.25, y: 0.3, delay: 0 },
  { x: 0.7, y: 0.22, delay: 700 },
  { x: 0.5, y: 0.4, delay: 1400 },
  { x: 0.15, y: 0.5, delay: 2100 },
  { x: 0.85, y: 0.45, delay: 2800 },
];

/** Confetti or fireworks after unwrapping. Nothing is shown when the user prefers reduced motion. */
const Celebration = ({ animation, colors }: { animation: GiftAnimation; colors: string[] }) => {
  const { width, height } = useWindowSize();
  const [launched, setLaunched] = useState(1);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  useEffect(() => {
    if (animation !== 'fireworks') return;
    const timers = BURSTS.slice(1).map((burst, index) => setTimeout(() => setLaunched(index + 2), burst.delay));
    return () => timers.forEach(clearTimeout);
  }, [animation]);

  if (animation === 'none' || reducedMotion) return null;

  if (animation === 'confetti') {
    return (
      <Confetti width={width} height={height} recycle={false} numberOfPieces={400} gravity={0.12}
        colors={colors} className="pointer-events-none" data-testid="celebration-confetti" style={{ position: 'fixed' }} />
    );
  }

  return (
    <>
      {BURSTS.slice(0, launched).map((burst) => (
        <Confetti key={`${burst.x}-${burst.y}`} width={width} height={height} recycle={false} numberOfPieces={140}
          confettiSource={{ x: burst.x * width, y: burst.y * height, w: 8, h: 8 }}
          initialVelocityX={{ min: -8, max: 8 }} initialVelocityY={{ min: -12, max: 4 }} gravity={0.18} tweenDuration={200}
          colors={colors} className="pointer-events-none" data-testid="celebration-fireworks" style={{ position: 'fixed' }} />
      ))}
    </>
  );
};

export default Celebration;
