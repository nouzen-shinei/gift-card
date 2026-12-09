import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, CreditCard, ExternalLink, Gift, Image, Key, LoaderCircle, Mail, MessageSquare, Shield, Store,
} from 'lucide-react';
import { useCreatedGift } from '../context/createdGiftContext';
import { createGift, GiftApiError } from '../lib/giftApi';
import { isBackendConfigured } from '../lib/supabase';
import { toDateTimeLocal } from '../lib/format';
import { errorProps, inputClass } from '../lib/fieldProps';
import { ANIMATIONS, THEMES, THEME_IDS } from '../lib/themes';
import {
  EMPTY_FORM, LIMITS, scheduleBounds, stepOfField, toDraft, validateCardStep, validateOptionsStep,
  validatePeopleStep, type FormErrors, type GiftFormState,
} from '../lib/giftForm';
import { ChoiceTile, FieldError } from './ui';

const STEP_TITLES = {
  1: ['Gift Card Details', 'Enter the gift card information you want to regift'],
  2: ['Recipient Information', 'Who is receiving this gift?'],
  3: ['Customize Experience', 'Make it special with a personal touch'],
} as const;

const labelClass = 'flex items-center text-sm font-medium text-white mb-2 drop-shadow-md';
const hasErrors = (errors: FormErrors) => Object.keys(errors).length > 0;

const GiftCardForm = () => {
  const navigate = useNavigate();
  const { rememberGift } = useCreatedGift();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<GiftFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [creating, setCreating] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // After a step change the heading of the new step receives the focus (for keyboard and screen
  // reader users), but not when the page is first opened.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const update = <K extends keyof GiftFormState>(key: K, value: GiftFormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const goTo = (next: 1 | 2 | 3) => {
    setStep(next);
    setErrors({});
    setSubmitError('');
    window.scrollTo({ top: 0 });
  };

  // One submit handler for all steps: Enter in a field or the main button checks the current step
  // and moves on; only step 3 creates the gift.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (creating) return;
    if (step === 1 || step === 2) {
      const stepErrors = step === 1 ? validateCardStep(form) : validatePeopleStep(form);
      if (hasErrors(stepErrors)) {
        setErrors(stepErrors);
        return;
      }
      goTo(step === 1 ? 2 : 3);
      return;
    }

    const optionErrors = validateOptionsStep(form);
    if (hasErrors(optionErrors)) {
      setErrors(optionErrors);
      return;
    }
    if (!isBackendConfigured) {
      setSubmitError('The gift service is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.');
      return;
    }

    setCreating(true);
    setSubmitError('');
    try {
      const draft = toDraft(form);
      const created = await createGift(draft);
      rememberGift({ ...created, draft });
      navigate('/share');
    } catch (error) {
      if (error instanceof GiftApiError && error.code === 'invalid' && error.field && error.field in EMPTY_FORM) {
        // The server found a problem that the form did not: show it at the field concerned.
        const field = error.field as keyof GiftFormState;
        setStep(stepOfField(field));
        setErrors({ [field]: error.message });
      } else {
        setSubmitError(error instanceof Error ? error.message : 'The gift could not be created. Please try again.');
      }
    } finally {
      setCreating(false);
    }
  };

  const bounds = scheduleBounds();
  const [title, subtitle] = STEP_TITLES[step];

  return (
    <div className="py-20 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <div className="glass-card rounded-xl p-6 shadow-xl">
          <div className="mb-8">
            <ol className="flex items-center justify-center w-full max-w-2xl mx-auto" aria-label="Steps">
              {[1, 2, 3].map((number) => (
                <Fragment key={number}>
                  <li
                    aria-current={number === step ? 'step' : undefined}
                    className={`relative flex items-center justify-center w-10 h-10 rounded-full step-indicator text-white ${
                      number <= step ? 'active' : ''
                    }`}
                  >
                    <span className="sr-only">Step </span>
                    {number}
                  </li>
                  {number < 3 && (
                    <li aria-hidden="true" className={`flex-1 h-1 mx-2 rounded ${number < step ? 'bg-white/60' : 'bg-white/25'}`} />
                  )}
                </Fragment>
              ))}
            </ol>
            <div className="mt-4 text-center">
              <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-white drop-shadow-lg focus:outline-none">
                {title}
              </h1>
              <p className="text-white mt-2 drop-shadow-md">{subtitle}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {step === 1 && (
              <div className="space-y-6">
                <fieldset>
                  <legend className="block text-sm font-medium text-white mb-3 drop-shadow-md">Card Type</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <ChoiceTile name="type" value="physical" checked={form.type === 'physical'} onSelect={() => update('type', 'physical')} className="glass-button p-4 text-center">
                      <span className="icon-backdrop rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                        <CreditCard className="h-8 w-8 text-cyan-300" aria-hidden="true" />
                      </span>
                      <span className="block mt-2 font-medium text-white">Physical Card</span>
                      <span className="block text-xs text-white/90">Card with number &amp; PIN</span>
                    </ChoiceTile>
                    <ChoiceTile name="type" value="digital" checked={form.type === 'digital'} onSelect={() => update('type', 'digital')} className="glass-button p-4 text-center">
                      <span className="icon-backdrop rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                        <Gift className="h-8 w-8 text-yellow-300" aria-hidden="true" />
                      </span>
                      <span className="block mt-2 font-medium text-white">Digital Code</span>
                      <span className="block text-xs text-white/90">E-gift card with code only</span>
                    </ChoiceTile>
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="store" className={labelClass}>
                    <Store className="mr-2 h-4 w-4 text-emerald-300" aria-hidden="true" />
                    Store/Brand
                  </label>
                  <input id="store" name="store" type="text" maxLength={LIMITS.store} value={form.store}
                    onChange={(e) => update('store', e.target.value)} className={inputClass(!!errors.store)}
                    placeholder="e.g., Amazon, Starbucks, Myntra" {...errorProps('store', errors.store)} />
                  <FieldError id="store" message={errors.store} />
                </div>

                {form.type === 'physical' ? (
                  <>
                    <div>
                      <label htmlFor="cardNumber" className={labelClass}>
                        <CreditCard className="mr-2 h-4 w-4 text-cyan-300" aria-hidden="true" />
                        Card Number
                      </label>
                      <input id="cardNumber" name="cardNumber" type="text" autoComplete="off" maxLength={LIMITS.cardNumber}
                        value={form.cardNumber} onChange={(e) => update('cardNumber', e.target.value)}
                        className={inputClass(!!errors.cardNumber)} placeholder="Card number" {...errorProps('cardNumber', errors.cardNumber)} />
                      <FieldError id="cardNumber" message={errors.cardNumber} />
                    </div>
                    <div>
                      <label htmlFor="pin" className={labelClass}>
                        <Key className="mr-2 h-4 w-4 text-yellow-300" aria-hidden="true" />
                        PIN (if applicable)
                      </label>
                      <input id="pin" name="pin" type="text" autoComplete="off" maxLength={LIMITS.pin} value={form.pin}
                        onChange={(e) => update('pin', e.target.value)} className={inputClass(!!errors.pin)} placeholder="PIN"
                        {...errorProps('pin', errors.pin)} />
                      <FieldError id="pin" message={errors.pin} />
                    </div>
                  </>
                ) : (
                  <div>
                    <label htmlFor="code" className={labelClass}>
                      <Key className="mr-2 h-4 w-4 text-yellow-300" aria-hidden="true" />
                      Gift Card Code
                    </label>
                    <input id="code" name="code" type="text" autoComplete="off" maxLength={LIMITS.code} value={form.code}
                      onChange={(e) => update('code', e.target.value)} className={inputClass(!!errors.code)} placeholder="Gift card code"
                      {...errorProps('code', errors.code)} />
                    <FieldError id="code" message={errors.code} />
                  </div>
                )}

                <div>
                  <label htmlFor="amount" className={labelClass}>
                    <CreditCard className="mr-2 h-4 w-4 text-emerald-300" aria-hidden="true" />
                    Amount/Balance (Optional)
                  </label>
                  <input id="amount" name="amount" type="text" maxLength={LIMITS.amount} value={form.amount}
                    onChange={(e) => update('amount', e.target.value)} className={inputClass(!!errors.amount)}
                    placeholder="e.g., ₹500, $50.00, 800 Robux, 1000 V-Bucks" {...errorProps('amount', errors.amount)} />
                  <FieldError id="amount" message={errors.amount} />
                </div>

                <div>
                  <label htmlFor="redeemLink" className={labelClass}>
                    <ExternalLink className="mr-2 h-4 w-4 text-blue-300" aria-hidden="true" />
                    Redemption Link (Optional)
                  </label>
                  <input id="redeemLink" name="redeemLink" type="url" inputMode="url" maxLength={LIMITS.redeemLink}
                    value={form.redeemLink} onChange={(e) => update('redeemLink', e.target.value)}
                    className={inputClass(!!errors.redeemLink)} placeholder="e.g., https://www.amazon.in/redeem"
                    {...errorProps('redeemLink', errors.redeemLink)} />
                  <FieldError id="redeemLink" message={errors.redeemLink} />
                </div>

                <div className="flex justify-end pt-4">
                  <button type="submit" className="glass-button px-6 py-3 text-white rounded-md font-medium">
                    Next
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <fieldset className="glass-button rounded-lg p-6 space-y-4">
                    <legend className="text-lg font-medium text-white drop-shadow-md float-left w-full mb-4">From You</legend>
                    <div className="clear-left">
                      <label htmlFor="senderName" className={labelClass}>
                        <Gift className="mr-2 h-4 w-4 text-cyan-300" aria-hidden="true" />
                        Your Name
                      </label>
                      <input id="senderName" name="senderName" type="text" autoComplete="name" maxLength={LIMITS.name}
                        value={form.senderName} onChange={(e) => update('senderName', e.target.value)}
                        className={inputClass(!!errors.senderName)} placeholder="Your name" {...errorProps('senderName', errors.senderName)} />
                      <FieldError id="senderName" message={errors.senderName} />
                    </div>
                    <div>
                      <label htmlFor="senderEmail" className={labelClass}>
                        <Mail className="mr-2 h-4 w-4 text-orange-300" aria-hidden="true" />
                        Your Email
                      </label>
                      <input id="senderEmail" name="senderEmail" type="email" autoComplete="email" value={form.senderEmail}
                        onChange={(e) => update('senderEmail', e.target.value)} className={inputClass(!!errors.senderEmail)}
                        placeholder="your.email@example.com"
                        {...errorProps('senderEmail', errors.senderEmail, 'senderEmail-hint')} />
                      <p id="senderEmail-hint" className="mt-1 text-xs text-white/90">We will email you when the gift is opened.</p>
                      <FieldError id="senderEmail" message={errors.senderEmail} />
                    </div>
                  </fieldset>

                  <fieldset className="glass-button rounded-lg p-6 space-y-4">
                    <legend className="text-lg font-medium text-white drop-shadow-md float-left w-full mb-4">To Recipient</legend>
                    <div className="clear-left">
                      <label htmlFor="recipientName" className={labelClass}>
                        <Gift className="mr-2 h-4 w-4 text-cyan-300" aria-hidden="true" />
                        Recipient&apos;s Name
                      </label>
                      <input id="recipientName" name="recipientName" type="text" maxLength={LIMITS.name} value={form.recipientName}
                        onChange={(e) => update('recipientName', e.target.value)} className={inputClass(!!errors.recipientName)}
                        placeholder="Recipient's name" {...errorProps('recipientName', errors.recipientName)} />
                      <FieldError id="recipientName" message={errors.recipientName} />
                    </div>
                    <div>
                      <label className="flex items-start mb-3 space-x-2">
                        <input type="checkbox" name="includeRecipientEmail" checked={form.includeRecipientEmail}
                          onChange={(e) => update('includeRecipientEmail', e.target.checked)} className="mt-1 h-4 w-4 rounded" />
                        <span className="text-sm text-white drop-shadow-md">Include recipient&apos;s email (recommended)</span>
                      </label>
                      {form.includeRecipientEmail && (
                        <>
                          <label htmlFor="recipientEmail" className={labelClass}>
                            <Mail className="mr-2 h-4 w-4 text-orange-300" aria-hidden="true" />
                            Recipient&apos;s Email
                          </label>
                          <input id="recipientEmail" name="recipientEmail" type="email" value={form.recipientEmail}
                            onChange={(e) => update('recipientEmail', e.target.value)} className={inputClass(!!errors.recipientEmail)}
                            placeholder="recipient@example.com" {...errorProps('recipientEmail', errors.recipientEmail)} />
                          <FieldError id="recipientEmail" message={errors.recipientEmail} />
                        </>
                      )}
                    </div>
                  </fieldset>
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>
                    <MessageSquare className="mr-2 h-4 w-4 text-blue-300" aria-hidden="true" />
                    Personal Message
                  </label>
                  <textarea id="message" name="message" rows={4} maxLength={LIMITS.message} value={form.message}
                    onChange={(e) => update('message', e.target.value)} className={inputClass(!!errors.message)}
                    placeholder="Add a personal message to the recipient..." {...errorProps('message', errors.message)} />
                  <div className="flex justify-between">
                    <FieldError id="message" message={errors.message} />
                    <span className="ml-auto mt-1 text-xs text-white/90">{form.message.length} / {LIMITS.message}</span>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button type="button" onClick={() => goTo(1)} className="glass-input px-6 py-3 text-gray-900 rounded-md font-medium">
                    Back
                  </button>
                  <button type="submit" className="glass-button px-6 py-3 text-white rounded-md font-medium">
                    Next
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-button rounded-lg p-6 space-y-4">
                    <h2 className="text-lg font-medium text-white drop-shadow-md">Appearance</h2>
                    <fieldset>
                      <legend className="flex items-center text-sm font-medium text-white mb-3 drop-shadow-md">
                        <Image className="mr-2 h-4 w-4 text-pink-300" aria-hidden="true" />
                        Choose a Theme
                      </legend>
                      <div className="grid grid-cols-2 gap-3">
                        {THEME_IDS.map((theme) => (
                          <ChoiceTile key={theme} name="theme" value={theme} checked={form.theme === theme}
                            onSelect={() => update('theme', theme)} className="glass-input p-3 text-center">
                            <span className="font-medium text-gray-900">
                              <span aria-hidden="true">{THEMES[theme].emoji} </span>
                              {THEMES[theme].label}
                            </span>
                          </ChoiceTile>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend className="block text-sm font-medium text-white mb-3 drop-shadow-md">Animation Style</legend>
                      <div className="grid grid-cols-3 gap-3">
                        {ANIMATIONS.map((animation) => (
                          <ChoiceTile key={animation.id} name="animation" value={animation.id} checked={form.animation === animation.id}
                            onSelect={() => update('animation', animation.id)} className="glass-input p-3 text-center">
                            <span className="text-gray-900 font-medium">{animation.label}</span>
                          </ChoiceTile>
                        ))}
                      </div>
                    </fieldset>
                  </div>

                  <div className="glass-button rounded-lg p-6 space-y-4">
                    <h2 className="text-lg font-medium text-white drop-shadow-md">Security &amp; Delivery</h2>
                    <div>
                      <label className="flex items-start mb-3 space-x-2">
                        <input type="checkbox" name="passwordProtect" checked={form.passwordProtect}
                          onChange={(e) => update('passwordProtect', e.target.checked)} className="mt-1 h-4 w-4 rounded" />
                        <span className="text-sm text-white flex items-start drop-shadow-md">
                          <Shield className="mr-2 h-4 w-4 mt-0.5 text-emerald-300" aria-hidden="true" />
                          Password protect this gift card
                        </span>
                      </label>
                      {form.passwordProtect && (
                        <>
                          <label htmlFor="password" className="sr-only">Password</label>
                          <input id="password" name="password" type="password" autoComplete="new-password" maxLength={LIMITS.passwordMax}
                            value={form.password} onChange={(e) => update('password', e.target.value)}
                            className={inputClass(!!errors.password)} placeholder="Enter a password"
                            {...errorProps('password', errors.password, 'password-hint')} />
                          <p id="password-hint" className="mt-1 text-xs text-white/90">
                            Tell the recipient the password separately, for example by phone.
                          </p>
                          <FieldError id="password" message={errors.password} />
                        </>
                      )}
                    </div>

                    <div>
                      <label className="flex items-start mb-3 space-x-2">
                        <input type="checkbox" name="scheduleDelivery" checked={form.scheduleDelivery}
                          onChange={(e) => update('scheduleDelivery', e.target.checked)} className="mt-1 h-4 w-4 rounded" />
                        <span className="text-sm text-white flex items-start drop-shadow-md">
                          <Calendar className="mr-2 h-4 w-4 mt-0.5 text-blue-300" aria-hidden="true" />
                          Schedule delivery for a future date
                        </span>
                      </label>
                      {form.scheduleDelivery && (
                        <>
                          <label htmlFor="scheduledFor" className="sr-only">Delivery date and time</label>
                          <input id="scheduledFor" name="scheduledFor" type="datetime-local" step={300}
                            min={toDateTimeLocal(bounds.min)} max={toDateTimeLocal(bounds.max)} value={form.scheduledFor}
                            onChange={(e) => update('scheduledFor', e.target.value)} className={inputClass(!!errors.scheduledFor)}
                            {...errorProps('scheduledFor', errors.scheduledFor, 'scheduledFor-hint')} />
                          <p id="scheduledFor-hint" className="mt-1 text-xs text-white/90">
                            Between {LIMITS.scheduleMinMinutes} minutes and {LIMITS.scheduleMaxDays} days from now. The gift
                            opens at this time and the email is sent then.
                          </p>
                          <FieldError id="scheduledFor" message={errors.scheduledFor} />
                        </>
                      )}
                    </div>

                    <div className="glass-card rounded-lg p-4 mt-6">
                      <h3 className="font-medium text-white flex items-center drop-shadow-md">
                        <Shield className="mr-2 h-4 w-4 text-emerald-300" aria-hidden="true" />
                        Security Features
                      </h3>
                      <ul className="mt-2 text-sm text-white space-y-1">
                        <li>• Card details can be viewed only once</li>
                        <li>• The link expires 7 days after the gift becomes available</li>
                        <li>• Optional password, checked by the server</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {submitError && (
                  <p role="alert" className="rounded-md bg-red-700/80 p-3 text-sm text-white">
                    {submitError}
                  </p>
                )}

                <div className="flex justify-between pt-4">
                  <button type="button" onClick={() => goTo(2)} disabled={creating}
                    className="glass-input px-6 py-3 text-gray-900 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                    Back
                  </button>
                  <button type="submit" disabled={creating}
                    className="glass-button px-6 py-3 text-white rounded-md font-medium flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {creating ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <span>Create Gift Card</span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default GiftCardForm;
