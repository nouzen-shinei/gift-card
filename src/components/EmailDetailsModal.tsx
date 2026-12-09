import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, LoaderCircle, Mail, Send, X } from 'lucide-react';
import { EmailApiError, sendGiftDetails } from '../lib/emailApi';
import { isEmail } from '../lib/giftForm';
import { errorProps, inputClass } from '../lib/fieldProps';
import { FieldError } from './ui';

interface EmailDetailsModalProps {
  giftId: string;
  unwrapToken: string;
  defaultName: string;
  onClose: () => void;
}

/** Dialog in which the recipient enters an address to receive the card details by email. */
const EmailDetailsModal = ({ giftId, unwrapToken, defaultName, onClose }: EmailDetailsModalProps) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState<{ field?: 'email' | 'name'; message: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !sending) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, sending]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isEmail(email)) {
      setError({ field: 'email', message: 'Please enter a valid email address' });
      return;
    }
    if (!name.trim()) {
      setError({ field: 'name', message: 'Please enter your name' });
      return;
    }
    setError(null);
    setSending(true);
    try {
      await sendGiftDetails(giftId, unwrapToken, email.trim(), name.trim());
      setSent(true);
    } catch (err) {
      setError({ message: err instanceof EmailApiError ? err.message : 'The email could not be sent.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* The backdrop is a sibling of the dialog, so a click next to the dialog closes it. */}
      <button type="button" aria-label="Close" tabIndex={-1} onClick={() => !sending && onClose()}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default" />
      <div role="dialog" aria-modal="true" aria-labelledby="email-details-title"
        className="relative glass-card-strong rounded-xl p-6 w-full max-w-md border border-white/30">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Mail className="h-6 w-6 text-cyan-200 mr-3" aria-hidden="true" />
            <h2 id="email-details-title" className="text-xl font-semibold text-white">Email Gift Card Details</h2>
          </div>
          <button type="button" onClick={onClose} disabled={sending} aria-label="Close dialog"
            className="text-white hover:text-white/80 transition-colors disabled:opacity-50">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {sent ? (
          <div className="text-center py-4" role="status">
            <div className="w-16 h-16 rounded-full bg-green-500/30 flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-green-200" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Email Sent!</h3>
            <p className="text-white text-sm">The gift card details have been sent to {email.trim()}.</p>
            <button type="button" onClick={onClose} className="mt-6 px-6 py-2 glass-button text-white rounded-md">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-white text-sm">
              Keep a copy of the card number, PIN or code. The email does not contain any password.
            </p>
            <div>
              <label htmlFor="details-name" className="block text-sm font-medium text-white mb-2">Your Name</label>
              <input id="details-name" type="text" autoComplete="name" maxLength={80} value={name}
                onChange={(e) => setName(e.target.value)} disabled={sending}
                className={inputClass(error?.field === 'name')} placeholder="Enter your name"
                {...errorProps('details-name', error?.field === 'name' ? error.message : undefined)} />
              <FieldError id="details-name" message={error?.field === 'name' ? error.message : undefined} />
            </div>
            <div>
              <label htmlFor="details-email" className="block text-sm font-medium text-white mb-2">Email Address</label>
              <input ref={emailRef} id="details-email" type="email" autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} disabled={sending}
                className={inputClass(error?.field === 'email')} placeholder="Enter your email address"
                {...errorProps('details-email', error?.field === 'email' ? error.message : undefined)} />
              <FieldError id="details-email" message={error?.field === 'email' ? error.message : undefined} />
            </div>
            {error && !error.field && (
              <p role="alert" className="rounded-md bg-red-700/80 p-3 text-sm text-white">{error.message}</p>
            )}
            <div className="flex space-x-3 pt-2">
              <button type="button" onClick={onClose} disabled={sending}
                className="flex-1 px-4 py-3 glass-input text-gray-900 rounded-md disabled:opacity-50">
                Cancel
              </button>
              <button type="submit" disabled={sending}
                className="flex-1 px-4 py-3 glass-button text-white rounded-md flex items-center justify-center disabled:opacity-50">
                {sending ? (
                  <><LoaderCircle className="h-4 w-4 mr-2 animate-spin" aria-hidden="true" /> Sending...</>
                ) : (
                  <><Send className="h-4 w-4 mr-2" aria-hidden="true" /> Send Email</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EmailDetailsModal;
