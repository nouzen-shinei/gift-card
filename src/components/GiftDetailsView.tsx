import { useState } from 'react';
import { Check, Copy, Eye, Gift, Mail } from 'lucide-react';
import type { GiftDetails } from '../types';
import { normalizeUrl } from '../lib/format';

interface GiftDetailsViewProps {
  details: GiftDetails;
  /** shown in the creator's preview instead of the email button */
  isPreview?: boolean;
  onEmailDetails?: () => void;
}

/** The unwrapped gift: message, card details with copy buttons, and the redeem link. */
const GiftDetailsView = ({ details, isPreview = false, onEmailDetails }: GiftDetailsViewProps) => {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      setTimeout(() => setCopied((current) => (current === field ? null : current)), 2000);
    } catch {
      window.prompt('Copy this text:', value);
    }
  };

  const rows =
    details.type === 'physical'
      ? [
          { id: 'cardNumber', label: 'Card Number', value: details.cardNumber },
          { id: 'pin', label: 'PIN', value: details.pin },
        ]
      : [{ id: 'code', label: 'Gift Card Code', value: details.code }];

  return (
    <div className="p-6 sm:p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">You&apos;ve received a gift from {details.senderName}!</h1>
        {details.message && (
          <div className="mt-6 p-6 glass-card-dark rounded-lg border border-white/20 max-w-lg mx-auto">
            <h2 className="text-sm font-medium text-white mb-4 uppercase tracking-wide">Personal Message</h2>
            <p className="text-white text-lg leading-relaxed drop-shadow-md whitespace-pre-wrap italic">
              &ldquo;{details.message}&rdquo;
            </p>
          </div>
        )}
      </div>

      <div className="glass-card-dark p-6 rounded-lg mb-6">
        <div className="flex justify-between items-center mb-4 gap-4">
          <h2 className="text-xl font-semibold text-white flex items-center drop-shadow-md">
            <Gift className="mr-2 h-5 w-5 text-cyan-200" aria-hidden="true" />
            {details.store} Gift Card
          </h2>
          {details.amount && <span className="text-lg font-bold text-green-100 drop-shadow-md">{details.amount}</span>}
        </div>

        <dl className="space-y-4">
          {rows
            .filter((row) => row.value)
            .map((row) => (
              <div key={row.id}>
                <div className="flex justify-between items-center">
                  <dt className="block text-sm font-medium text-white">{row.label}</dt>
                  <button type="button" onClick={() => copy(row.id, row.value ?? '')} aria-label={`Copy ${row.label}`}
                    className="text-white hover:text-white/80 text-sm flex items-center transition-colors">
                    {copied === row.id ? (
                      <><Check className="h-4 w-4 mr-1" aria-hidden="true" /> Copied</>
                    ) : (
                      <><Copy className="h-4 w-4 mr-1" aria-hidden="true" /> Copy</>
                    )}
                  </button>
                </div>
                <dd className="mt-1 p-3 glass-input rounded font-mono text-lg tracking-wide break-all text-gray-900" data-testid={`detail-${row.id}`}>
                  {row.value}
                </dd>
              </div>
            ))}
        </dl>

        {details.redeemLink && (
          <a href={normalizeUrl(details.redeemLink)} target="_blank" rel="noopener noreferrer"
            className="mt-6 block w-full text-center glass-button text-white py-3 px-4 rounded-md transition-all drop-shadow-lg">
            Redeem Gift Card
          </a>
        )}

        <p className="mt-6 text-sm text-white flex items-center drop-shadow-sm">
          <Eye className="h-4 w-4 mr-1 flex-shrink-0" aria-hidden="true" />
          {isPreview
            ? 'Preview only: the recipient sees these details once.'
            : 'These details are shown only once. Copy them or email them to yourself now.'}
        </p>
      </div>

      {!isPreview && onEmailDetails && (
        <div className="text-center mb-2">
          <p className="text-white mb-4 drop-shadow-md">Save these details by sending them to your email</p>
          <button type="button" onClick={onEmailDetails}
            className="px-6 py-3 glass-button text-white rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-300 transition-all drop-shadow-lg inline-flex items-center justify-center">
            <Mail className="h-4 w-4 mr-2" aria-hidden="true" />
            Email Gift Card Details
          </button>
        </div>
      )}
    </div>
  );
};

export default GiftDetailsView;
