import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CircleAlert, Gift, Hourglass, LoaderCircle, Lock, PackageOpen, ShieldCheck } from 'lucide-react';
import { useCreatedGift } from '../context/createdGiftContext';
import { getGift, GiftApiError, unwrapGift } from '../lib/giftApi';
import { notifyGiftOpened } from '../lib/emailApi';
import { formatDate } from '../lib/format';
import { THEMES } from '../lib/themes';
import type { CreatedGift, GiftAnimation, GiftDetails, GiftTheme, PublicGift } from '../types';
import Celebration from './Celebration';
import CountdownTimer from './CountdownTimer';
import EmailDetailsModal from './EmailDetailsModal';
import GiftDetailsView from './GiftDetailsView';

// ---------------------------------------------------------------------- layout
function GiftShell({ theme, children, banner }: { theme: GiftTheme; children: ReactNode; banner?: ReactNode }) {
  const look = THEMES[theme] ?? THEMES.default;
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <article className={`max-w-2xl w-full glass-card rounded-xl overflow-hidden border-2 ${look.border}`} data-theme={theme}>
        <div className={`bg-gradient-to-r ${look.header} px-6 py-3 flex items-center justify-between`}>
          <span className="text-white font-semibold tracking-wide">ReGift</span>
          <span className="text-2xl" role="img" aria-label={`${look.label} theme`}>{look.emoji}</span>
        </div>
        {banner}
        {children}
      </article>
      <aside className="mt-6 max-w-md w-full">
        <div className="glass-card rounded-lg p-4 border border-white/20 text-center">
          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500/30 mb-3">
            <Gift className="h-4 w-4 text-cyan-100" aria-hidden="true" />
          </div>
          <p className="text-white text-sm mb-3">Want to create your own gift card?</p>
          <Link to="/" className="text-white text-sm font-medium underline decoration-dotted underline-offset-4 hover:decoration-solid">
            Get started here
          </Link>
        </div>
      </aside>
    </div>
  );
}

function StatusMessage({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="p-8 text-center" role="status">
      <div className="icon-backdrop-lg rounded-full w-16 h-16 flex items-center justify-center mb-6 inline-flex">{icon}</div>
      <h1 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">{title}</h1>
      <div className="text-white drop-shadow-md">{children}</div>
    </div>
  );
}

// ------------------------------------------------------- wrapped gift (before)
interface WrappedProps {
  senderName: string;
  message: string | null;
  hasPassword: boolean;
  isPreview?: boolean;
  busy: boolean;
  passwordError: string;
  onUnwrap: (password: string) => void;
}

function WrappedGift({ senderName, message, hasPassword, isPreview = false, busy, passwordError, onUnwrap }: WrappedProps) {
  const [password, setPassword] = useState('');
  const askPassword = hasPassword && !isPreview;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onUnwrap(password);
  };

  return (
    <form className="p-8" onSubmit={submit} noValidate>
      <div className="text-center mb-8">
        <div className="icon-backdrop-lg rounded-full w-20 h-20 flex items-center justify-center inline-flex float-animation">
          <Gift className="h-10 w-10 text-cyan-100" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold mt-4 text-white drop-shadow-lg">You&apos;ve received a gift from {senderName}!</h1>
        {message && (
          <div className="mt-4 mb-4 p-6 glass-card-dark rounded-lg border border-white/20">
            <h2 className="text-sm font-medium text-white mb-3 uppercase tracking-wide">Personal Message</h2>
            <p className="text-white text-lg leading-relaxed drop-shadow-md whitespace-pre-wrap">&ldquo;{message}&rdquo;</p>
          </div>
        )}
        <p className="mt-2 text-white drop-shadow-md">Click to unwrap your gift card</p>
      </div>

      {hasPassword && (
        <div className="max-w-md mx-auto mb-6">
          <div className="flex items-center mb-3">
            <Lock className="h-5 w-5 text-white mr-2" aria-hidden="true" />
            <span className="text-white drop-shadow-md">
              {isPreview ? 'The recipient will be asked for the password here.' : 'This gift is password protected'}
            </span>
          </div>
          {askPassword && (
            <>
              <label htmlFor="gift-password" className="sr-only">Password</label>
              <input id="gift-password" type="password" autoComplete="off" value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="Enter password"
                className="glass-input block w-full rounded-md p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                aria-invalid={passwordError ? true : undefined} aria-describedby={passwordError ? 'gift-password-error' : undefined} />
              {passwordError && (
                <p id="gift-password-error" role="alert" className="mt-2 inline-block rounded bg-red-700/80 px-2 py-1 text-sm text-white">
                  {passwordError}
                </p>
              )}
            </>
          )}
        </div>
      )}

      <div className="text-center">
        <button type="submit" disabled={busy}
          className="relative px-8 py-4 glass-button text-white rounded-lg hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all font-medium text-lg drop-shadow-lg inline-flex items-center disabled:opacity-60">
          {busy && <LoaderCircle className="h-5 w-5 mr-2 animate-spin" aria-hidden="true" />}
          Unwrap Your Gift
        </button>
        <p className="mt-6 text-sm text-white flex items-center justify-center">
          <ShieldCheck className="h-4 w-4 mr-1" aria-hidden="true" />
          The details can be viewed only once, so have a moment to save them.
        </p>
      </div>
    </form>
  );
}

// ------------------------------------------------------ unwrapped gift (after)
function OpenedGift({ details, animation, theme, unwrapToken, isPreview = false }: {
  details: GiftDetails;
  animation: GiftAnimation;
  theme: GiftTheme;
  unwrapToken?: string;
  isPreview?: boolean;
}) {
  const [showEmail, setShowEmail] = useState(false);
  const closeEmail = useCallback(() => setShowEmail(false), []);
  return (
    <>
      <Celebration animation={animation} colors={(THEMES[theme] ?? THEMES.default).confetti} />
      <GiftDetailsView details={details} isPreview={isPreview}
        onEmailDetails={unwrapToken ? () => setShowEmail(true) : undefined} />
      {showEmail && unwrapToken && (
        <EmailDetailsModal giftId={details.id} unwrapToken={unwrapToken} defaultName={details.recipientName} onClose={closeEmail} />
      )}
    </>
  );
}

// ------------------------------------------------------------- creator preview
function CreatorPreview({ gift }: { gift: CreatedGift }) {
  const [opened, setOpened] = useState(false);
  const { draft } = gift;
  const details: GiftDetails = {
    id: gift.id, type: draft.type, store: draft.store, cardNumber: draft.cardNumber ?? null, pin: draft.pin ?? null,
    code: draft.code ?? null, amount: draft.amount ?? null, redeemLink: draft.redeemLink ?? null, message: draft.message,
    senderName: draft.senderName, recipientName: draft.recipientName, theme: draft.theme, animation: draft.animation,
    openedAt: null,
  };
  const banner = (
    <div className="bg-blue-600/70 px-6 py-2 text-center text-sm text-white" role="note">
      📝 Creator Preview: this page shows your own copy of the gift. It does not use up the recipient&apos;s link.
    </div>
  );
  return (
    <GiftShell theme={draft.theme} banner={banner}>
      {opened ? (
        <OpenedGift details={details} animation={draft.animation} theme={draft.theme} isPreview />
      ) : (
        <>
          {gift.scheduledFor && (
            <div className="px-8 pt-8">
              <CountdownTimer target={gift.scheduledFor} isPreview />
            </div>
          )}
          <WrappedGift senderName={draft.senderName} message={draft.message} hasPassword={Boolean(draft.password)}
            isPreview busy={false} passwordError="" onUnwrap={() => setOpened(true)} />
        </>
      )}
    </GiftShell>
  );
}

// ------------------------------------------------------------------- recipient
type View =
  | { kind: 'loading' }
  | { kind: 'failed'; code: string; message: string }
  | { kind: 'gift'; gift: PublicGift; clockOffset: number }
  | { kind: 'opened'; details: GiftDetails; unwrapToken: string };

function RecipientGift({ id }: { id: string }) {
  const [view, setView] = useState<View>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const load = useCallback(async () => {
    try {
      const gift = await getGift(id);
      setView({ kind: 'gift', gift, clockOffset: new Date(gift.serverTime).getTime() - Date.now() });
    } catch (error) {
      const code = error instanceof GiftApiError ? error.code : 'network';
      setView({ kind: 'failed', code, message: error instanceof Error ? error.message : 'The gift could not be loaded.' });
    }
  }, [id]);

  useEffect(() => {
    // Loading the gift is the purpose of this effect; the state is set when the answer arrives.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const unwrap = async (password: string) => {
    if (busy) return;
    setBusy(true);
    setPasswordError('');
    try {
      const result = await unwrapGift(id, password);
      setView({ kind: 'opened', details: result.gift, unwrapToken: result.unwrapToken });
      // The sender learns that the gift was opened; a failure here does not concern the recipient.
      notifyGiftOpened(id, result.unwrapToken).catch(() => undefined);
    } catch (error) {
      if (error instanceof GiftApiError && error.code === 'wrong_password') {
        setPasswordError(error.message);
      } else if (error instanceof GiftApiError && ['opened', 'expired', 'locked', 'scheduled'].includes(error.code)) {
        await load();
      } else {
        setPasswordError(error instanceof Error ? error.message : 'The gift could not be unwrapped.');
      }
    } finally {
      setBusy(false);
    }
  };

  if (view.kind === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status">
        <div className="text-center glass-card rounded-xl p-8">
          <LoaderCircle className="animate-spin h-12 w-12 text-white mx-auto mb-4" aria-hidden="true" />
          <p className="text-lg text-white">Loading your gift...</p>
        </div>
      </div>
    );
  }

  if (view.kind === 'failed') {
    return (
      <GiftShell theme="default">
        <StatusMessage icon={<CircleAlert className="h-8 w-8 text-red-100" aria-hidden="true" />}
          title={view.code === 'not_found' ? 'Gift Not Found' : 'Something Went Wrong'}>
          <p>{view.message}</p>
          {view.code !== 'not_found' && (
            <button type="button" onClick={() => { setView({ kind: 'loading' }); void load(); }}
              className="mt-6 px-6 py-3 glass-button text-white rounded-md">
              Try again
            </button>
          )}
        </StatusMessage>
      </GiftShell>
    );
  }

  if (view.kind === 'opened') {
    return (
      <GiftShell theme={view.details.theme}>
        <OpenedGift details={view.details} animation={view.details.animation} theme={view.details.theme} unwrapToken={view.unwrapToken} />
      </GiftShell>
    );
  }

  const { gift, clockOffset } = view;
  return (
    <GiftShell theme={gift.theme}>
      {gift.status === 'opened' && (
        <StatusMessage icon={<PackageOpen className="h-8 w-8 text-white" aria-hidden="true" />} title="This Gift Has Been Opened">
          <p>The gift from {gift.senderName} has already been unwrapped. For security, gift card details can be viewed only once.</p>
          <p className="mt-2">If you opened it yourself, look for the details in your email or ask {gift.senderName}.</p>
        </StatusMessage>
      )}
      {gift.status === 'expired' && (
        <StatusMessage icon={<Hourglass className="h-8 w-8 text-white" aria-hidden="true" />} title="This Gift Link Has Expired">
          <p>The link was valid until {formatDate(gift.expiresAt)}. Please ask {gift.senderName} to send the gift again.</p>
        </StatusMessage>
      )}
      {gift.status === 'locked' && (
        <StatusMessage icon={<Lock className="h-8 w-8 text-white" aria-hidden="true" />} title="This Gift Is Locked">
          <p>The password was entered wrongly too many times. Please contact {gift.senderName}.</p>
        </StatusMessage>
      )}
      {gift.status === 'scheduled' && gift.scheduledFor && (
        <div className="p-8">
          <p className="text-center text-white text-lg mb-4">{gift.senderName} has a gift for {gift.recipientName}!</p>
          <CountdownTimer target={gift.scheduledFor} clockOffset={clockOffset} onComplete={() => setTimeout(() => void load(), 1500)} />
        </div>
      )}
      {gift.status === 'ready' && (
        <WrappedGift senderName={gift.senderName} message={gift.message} hasPassword={gift.hasPassword}
          busy={busy} passwordError={passwordError} onUnwrap={unwrap} />
      )}
    </GiftShell>
  );
}

// ----------------------------------------------------------------------- route
const GiftPage = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { createdGift } = useCreatedGift();

  // The preview uses the creator's own copy of the gift from this browser tab. Without it, the
  // parameter has no effect: anyone else sees the normal page of the recipient.
  if (searchParams.get('preview') === 'true' && createdGift?.id === id) {
    return <CreatorPreview gift={createdGift} />;
  }
  return <RecipientGift key={id} id={id} />;
};

export default GiftPage;
