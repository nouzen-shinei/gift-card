import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

/** Error text below a field; the field refers to it with aria-describedby="<id>-error". */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} role="alert" className="mt-2 inline-flex items-center rounded bg-red-700/80 px-2 py-1 text-sm text-white">
      <CircleAlert className="h-4 w-4 mr-1 flex-shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

/** A large selectable tile that contains a visually hidden radio button. */
export function ChoiceTile({
  name,
  value,
  checked,
  onSelect,
  children,
  className = '',
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={`block cursor-pointer rounded-lg transition-all focus-within:ring-2 focus-within:ring-white ${
        checked ? 'ring-2 ring-cyan-300 bg-cyan-400/25' : 'hover:bg-white/25'
      } ${className}`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
    </label>
  );
}
