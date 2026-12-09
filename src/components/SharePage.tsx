import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Check, CircleAlert, Clock, Copy, Eye, KeyRound, LoaderCircle, Mail, Share2 } from 'lucide-react';
import { useCreatedGift } from '../context/createdGiftContext';
import { EmailApiError, sendGiftEmail } from '../lib/emailApi';
import { formatDate, formatDateTime } from '../lib/format';
import CountdownTimer from './CountdownTimer';

type EmailState =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'sent'; scheduled: boolean; sendAt: string | null }
  | { state: 'error'; message: string };

const SharePage = () => {
  const navigate = useNavigate();
  const { createdGift, forgetGift } = useCreatedGift();
  const [copied, setCopied] = useState<'link' | 'password' | null>(null);
  const [email, setEmail] = useState<EmailState>({ state: 'idle' });
  const startOver = useRef(false);

  // "Create Another Gift" forgets the gift only when this page has been left. Forgetting it before
  // the navigation has finished would show the redirect below and end on the home page.
  useEffect(() => () => {
    if (startOver.current) forgetGift();
  }, [forgetGift]);

  if (!createdGift) {
    return <Navigate to="/" replace />;
  }

  const { draft } = createdGift;
  const giftLink = `${window.location.origin}/gift/${createdGift.id}`;
  const hasEmail = Boolean(draft.recipientEmail);
  const scheduled = Boolean(createdGift.scheduledFor);

  const copy = async (what: 'link' | 'password', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt('Copy this text:', text);
    }
  };

  const sendEmail = async () => {
    if (!hasEmail || email.state === 'sending' || email.state === 'sent') return;
    setEmail({ state: 'sending' });
    try {
      const result = await sendGiftEmail(createdGift.id, createdGift.manageToken);
      setEmail({ state: 'sent', scheduled: result.scheduled, sendAt: result.sendAt });
    } catch (error) {
      setEmail({ state: 'error', message: error instanceof EmailApiError ? error.message : 'The email could not be sent.' });
    }
  };

  // Only the link is shared: a password must travel by another channel to be of any use.
  const whatsappText = `${draft.senderName} sent you a gift on ReGift! Open it here: ${giftLink}`;

  const createAnother = () => {
    startOver.current = true;
    navigate('/create');
  };

  return (
    <div className="py-20 px-4">
      <div className="max-w-xl mx-auto p-6 glass-card rounded-xl">
        <div className="text-center mb-8">
          <div className="icon-backdrop-lg rounded-full w-16 h-16 flex items-center justify-center mb-4 float-animation inline-flex">
            <Check className="h-8 w-8 text-emerald-300" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-white drop-shadow-lg">Your gift is ready to share!</h1>
          <p className="text-white mt-2 drop-shadow-md">Send this secure link to {draft.recipientName}</p>
        </div>

        {createdGift.scheduledFor && (
          <div className="mb-6">
            <CountdownTimer target={createdGift.scheduledFor} isPreview />
          </div>
        )}

        <div className="space-y-6">
          <div className="glass-card-dark p-4 rounded-lg">
            <div className="flex justify-between items-center gap-2">
              <span className="font-medium text-white truncate flex-1 drop-shadow-md" data-testid="gift-link">
                {giftLink}
              </span>
              <button type="button" onClick={() => copy('link', giftLink)}
                className="px-4 py-2 glass-button text-white rounded-md focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all flex items-center text-sm">
                {copied === 'link' ? <><Check className="h-4 w-4 mr-2" aria-hidden="true" /> Copied</> : <><Copy className="h-4 w-4 mr-2" aria-hidden="true" /> Copy Link</>}
              </button>
            </div>
          </div>

          <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
            <button type="button" onClick={sendEmail} disabled={!hasEmail || email.state === 'sending' || email.state === 'sent'}
              className="flex-1 px-4 py-3 rounded-md flex items-center justify-center text-sm font-medium transition-all glass-button text-white disabled:opacity-60 disabled:cursor-not-allowed">
              {email.state === 'sending' ? (
                <><LoaderCircle className="h-4 w-4 mr-2 animate-spin" aria-hidden="true" /> {scheduled ? 'Scheduling...' : 'Sending...'}</>
              ) : email.state === 'sent' ? (
                email.scheduled
                  ? <><Clock className="h-4 w-4 mr-2" aria-hidden="true" /> Email Scheduled</>
                  : <><Check className="h-4 w-4 mr-2" aria-hidden="true" /> Email Sent</>
              ) : (
                <><Mail className="h-4 w-4 mr-2" aria-hidden="true" /> {scheduled ? 'Schedule Email' : 'Send via Email'}</>
              )}
            </button>
            <a href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener noreferrer"
              className="flex-1 px-4 py-3 glass-button text-white rounded-md focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all flex items-center justify-center text-sm font-medium">
              <Share2 className="h-4 w-4 mr-2" aria-hidden="true" />
              Share via WhatsApp
            </a>
          </div>

          <div aria-live="polite">
            {!hasEmail && (
              <p className="text-white text-sm">No recipient email was entered, so please share the link yourself.</p>
            )}
            {email.state === 'error' && (
              <p role="alert" className="rounded-md bg-red-700/80 p-3 text-sm text-white flex items-center">
                <CircleAlert className="h-4 w-4 mr-2 flex-shrink-0" aria-hidden="true" />
                {email.message}
              </p>
            )}
            {email.state === 'sent' && (
              <div className="glass-card p-4 rounded-lg border border-green-200/50">
                <div className="flex items-center text-white">
                  {email.scheduled ? <Clock className="h-5 w-5 mr-2 text-green-300" aria-hidden="true" /> : <Check className="h-5 w-5 mr-2 text-green-300" aria-hidden="true" />}
                  <p className="text-sm">
                    {email.scheduled && email.sendAt
                      ? `The email to ${draft.recipientEmail} will be sent on ${formatDateTime(email.sendAt)}.`
                      : `The email has been sent to ${draft.recipientEmail}.`}
                  </p>
                </div>
              </div>
            )}
          </div>

          {draft.password && (
            <div className="glass-card p-4 rounded-lg border border-yellow-200/50">
              <div className="flex items-start text-white">
                <KeyRound className="h-5 w-5 mr-2 mt-0.5 text-yellow-200 flex-shrink-0" aria-hidden="true" />
                <div className="flex-1">
                  <p className="font-medium">This gift is password protected</p>
                  <p className="text-sm text-white">
                    The link and the email do not contain the password. Tell {draft.recipientName} the password in another
                    way, for example by phone or in a separate message.
                  </p>
                  <button type="button" onClick={() => copy('password', draft.password ?? '')}
                    className="mt-2 px-3 py-1 glass-button rounded text-sm inline-flex items-center">
                    {copied === 'password' ? <><Check className="h-4 w-4 mr-1" aria-hidden="true" /> Copied</> : <><Copy className="h-4 w-4 mr-1" aria-hidden="true" /> Copy password</>}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="glass-card p-4 rounded-lg border border-purple-200/40">
            <div className="flex items-center text-white">
              <Calendar className="h-5 w-5 mr-2 text-blue-200 flex-shrink-0" aria-hidden="true" />
              <p className="text-sm">
                {createdGift.scheduledFor
                  ? `The gift opens on ${formatDateTime(createdGift.scheduledFor)}. `
                  : 'The gift can be opened now. '}
                The link is valid until {formatDate(createdGift.expiresAt)} and the details can be viewed only once.
              </p>
            </div>
          </div>

          <div className="border-t border-white/30 pt-6 mt-6">
            <div className="flex justify-between items-center">
              <Link to={`/gift/${createdGift.id}?preview=true`}
                className="text-white hover:underline flex items-center text-sm font-medium transition-all drop-shadow-md">
                <Eye className="mr-1 h-4 w-4" aria-hidden="true" />
                Preview Gift
              </Link>
              <button type="button" onClick={createAnother}
                className="px-4 py-2 text-white hover:underline flex items-center text-sm font-medium transition-all drop-shadow-md">
                Create Another Gift
                <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharePage;
