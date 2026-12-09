import { useEffect, useRef, useState } from 'react';
import { Calendar, Clock, Timer } from 'lucide-react';
import { formatDateTime } from '../lib/format';

interface CountdownTimerProps {
  /** ISO time when the gift opens */
  target: string;
  /** server time minus browser time in ms, so a wrong clock on the device does not matter */
  clockOffset?: number;
  /** shown on the creator's share page */
  isPreview?: boolean;
  onComplete?: () => void;
}

function remaining(targetMs: number, nowMs: number) {
  const ms = Math.max(0, targetMs - nowMs);
  return {
    done: ms === 0,
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms % 86_400_000) / 3_600_000),
    minutes: Math.floor((ms % 3_600_000) / 60_000),
    seconds: Math.floor((ms % 60_000) / 1000),
  };
}

const CountdownTimer = ({ target, clockOffset = 0, isPreview = false, onComplete }: CountdownTimerProps) => {
  const targetMs = new Date(target).getTime();
  const [now, setNow] = useState(() => Date.now() + clockOffset);
  // The latest callback is kept in a ref, so a new function from the parent does not restart the timer.
  const completeRef = useRef(onComplete);
  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const timer = setInterval(() => {
      const current = Date.now() + clockOffset;
      setNow(current);
      if (current >= targetMs) {
        clearInterval(timer);
        completeRef.current?.();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [targetMs, clockOffset]);

  const time = remaining(targetMs, now);
  const units = [
    ['Days', time.days],
    ['Hours', time.hours],
    ['Minutes', time.minutes],
    ['Seconds', time.seconds],
  ] as const;

  return (
    <div className="glass-card p-6 rounded-lg border border-blue-200/40 mb-6">
      <div className="text-center">
        <div className="flex justify-center items-center mb-4">
          <div className="bg-blue-500/30 p-3 rounded-full">
            <Timer className="h-8 w-8 text-blue-100 animate-pulse" aria-hidden="true" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          {isPreview ? '⏰ Scheduled Gift' : '🎁 Gift Arriving Soon!'}
        </h2>
        <p className="text-white mb-6">
          {isPreview ? 'The recipient can open the gift on' : 'This gift will be available on'}
        </p>
        <div className="glass-card-dark p-4 rounded-lg mb-6">
          <div className="flex items-center justify-center text-white">
            <Calendar className="h-5 w-5 mr-2 text-blue-100" aria-hidden="true" />
            <span className="font-medium">{formatDateTime(target)}</span>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-4" role="timer" aria-label="Time until the gift opens">
          {units.map(([label, value]) => (
            <div key={label} className="glass-card-dark p-3 sm:p-4 rounded-lg">
              <div className="text-2xl font-bold text-white">{value}</div>
              <div className="text-sm text-white">{label}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center text-white">
          <Clock className="h-4 w-4 mr-2" aria-hidden="true" />
          <span className="text-sm">
            {isPreview
              ? 'Recipients see this countdown when they open the link early'
              : 'The gift opens by itself when the countdown reaches zero'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CountdownTimer;
