-- ReGift database schema for Supabase (PostgreSQL 15 or later).
--
-- Run this file once in the Supabase SQL editor (Project > SQL Editor > New query > Run). It can be
-- run again: every statement is idempotent.
--
-- The browser only knows the public "anon" key, so the table is closed to it: row level security is
-- enabled without any policy, and all privileges are revoked. The app works only through the
-- functions below. They run with the rights of their owner (SECURITY DEFINER), check every rule on
-- the server, and return only the fields the caller is allowed to see:
--
--   create_gift(p_gift)                    stores a new gift, returns its id and a manage token
--   get_gift(p_id)                         public information for the gift page (no card details)
--   unwrap_gift(p_id, p_password)          reveals the card details once and returns an unwrap token
--   gift_notification(p_id, p_token)       data for the email to the recipient (manage token needed)
--   gift_details_for_email(p_id, p_token)  card details for the "email me the details" function
--   gift_opened_notice(p_id, p_token)      data for the "your gift was opened" email to the sender
--   purge_gifts()                          deletes old gifts (service role only, e.g. from pg_cron)
--
-- Passwords are stored as bcrypt hashes; tokens are random 256-bit values stored as SHA-256 hashes.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ----------------------------------------------------------------------- table
create table if not exists public.gifts (
  id                      uuid primary key default gen_random_uuid(),
  type                    text not null check (type in ('physical', 'digital')),
  store                   text not null,
  card_number             text,
  pin                     text,
  code                    text,
  amount                  text,
  redeem_link             text,
  sender_name             text not null,
  sender_email            text not null,
  recipient_name          text not null,
  recipient_email         text,
  message                 text not null,
  theme                   text not null default 'default'
                          check (theme in ('default', 'birthday', 'holiday', 'congratulations')),
  animation               text not null default 'confetti'
                          check (animation in ('confetti', 'fireworks', 'none')),
  password_hash           text,
  scheduled_for           timestamptz,
  expires_at              timestamptz not null,
  created_at              timestamptz not null default now(),
  manage_token_hash       text not null,
  opened_at               timestamptz,
  failed_attempts         integer not null default 0,
  unwrap_token_hash       text,
  unwrap_token_expires_at timestamptz,
  notifications_sent      integer not null default 0,
  last_notified_at        timestamptz,
  detail_emails_sent      integer not null default 0,
  opened_notice_sent      boolean not null default false,
  constraint gifts_card_details check (
    (type = 'physical' and card_number is not null) or (type = 'digital' and code is not null)
  )
);

create index if not exists gifts_recipient_notified_idx
  on public.gifts (lower(recipient_email), last_notified_at);

alter table public.gifts enable row level security;
revoke all on table public.gifts from public, anon, authenticated;

-- ------------------------------------------------------------- private helpers
-- The schema "private" is not exposed by the Supabase API, so these helpers cannot be called directly.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.clean(p text) returns text
language sql immutable set search_path = '' as $$
  select nullif(btrim(p), '')
$$;

create or replace function private.hash_token(p text) returns text
language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(coalesce(p, ''), 'UTF8')), 'hex')
$$;

create or replace function private.new_token() returns text
language sql volatile set search_path = '' as $$
  select encode(extensions.gen_random_bytes(32), 'hex')
$$;

create or replace function private.is_email(p text) returns boolean
language sql immutable set search_path = '' as $$
  select p is not null and char_length(p) <= 254 and p ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
$$;

create or replace function private.is_uuid(p text) returns boolean
language sql immutable set search_path = '' as $$
  select p is not null and p ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
$$;

create or replace function private.invalid(p_field text, p_message text) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('error', 'invalid', 'field', p_field, 'message', p_message)
$$;

-- ready | scheduled | opened | expired | locked
create or replace function private.gift_status(g public.gifts) returns text
language sql stable set search_path = '' as $$
  select case
    when g.opened_at is not null then 'opened'
    when g.failed_attempts >= 10 then 'locked'
    when now() >= g.expires_at then 'expired'
    when g.scheduled_for > now() then 'scheduled'
    else 'ready'
  end
$$;

-- The card details, returned only by unwrap_gift and gift_details_for_email.
create or replace function private.gift_details(g public.gifts) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', g.id, 'type', g.type, 'store', g.store, 'cardNumber', g.card_number, 'pin', g.pin,
    'code', g.code, 'amount', g.amount, 'redeemLink', g.redeem_link, 'message', g.message,
    'senderName', g.sender_name, 'recipientName', g.recipient_name, 'theme', g.theme,
    'animation', g.animation, 'openedAt', g.opened_at
  )
$$;

-- ----------------------------------------------------------------- create_gift
create or replace function public.create_gift(p_gift jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_type            text := private.clean(p_gift ->> 'type');
  v_store           text := private.clean(p_gift ->> 'store');
  v_card_number     text := private.clean(p_gift ->> 'cardNumber');
  v_pin             text := private.clean(p_gift ->> 'pin');
  v_code            text := private.clean(p_gift ->> 'code');
  v_amount          text := private.clean(p_gift ->> 'amount');
  v_redeem_link     text := private.clean(p_gift ->> 'redeemLink');
  v_sender_name     text := private.clean(p_gift ->> 'senderName');
  v_sender_email    text := lower(private.clean(p_gift ->> 'senderEmail'));
  v_recipient_name  text := private.clean(p_gift ->> 'recipientName');
  v_recipient_email text := lower(private.clean(p_gift ->> 'recipientEmail'));
  v_message         text := private.clean(p_gift ->> 'message');
  v_theme           text := coalesce(private.clean(p_gift ->> 'theme'), 'default');
  v_animation       text := coalesce(private.clean(p_gift ->> 'animation'), 'confetti');
  v_password        text := nullif(p_gift ->> 'password', '');
  v_scheduled_for   timestamptz;
  v_token           text := private.new_token();
  v_id              uuid;
  v_expires_at      timestamptz;
begin
  if p_gift is null or jsonb_typeof(p_gift) <> 'object' then
    return private.invalid('gift', 'The gift data is missing.');
  end if;
  if v_type is null or v_type not in ('physical', 'digital') then
    return private.invalid('type', 'Choose a physical card or a digital code.');
  end if;
  if v_store is null or char_length(v_store) > 80 then
    return private.invalid('store', 'Enter the store or brand (up to 80 characters).');
  end if;
  if v_type = 'physical' then
    v_code := null;
    if v_card_number is null or char_length(v_card_number) > 64 then
      return private.invalid('cardNumber', 'Enter the card number (up to 64 characters).');
    end if;
    if char_length(v_pin) > 32 then
      return private.invalid('pin', 'The PIN can have up to 32 characters.');
    end if;
  else
    v_card_number := null;
    v_pin := null;
    if v_code is null or char_length(v_code) > 200 then
      return private.invalid('code', 'Enter the gift card code (up to 200 characters).');
    end if;
  end if;
  if char_length(v_amount) > 40 then
    return private.invalid('amount', 'The amount can have up to 40 characters.');
  end if;
  if v_redeem_link is not null
     and (char_length(v_redeem_link) > 500 or v_redeem_link !~* '^https?://[^[:space:]]+\.[^[:space:]]+$') then
    return private.invalid('redeemLink', 'Enter a web address that starts with https://');
  end if;
  if v_sender_name is null or char_length(v_sender_name) > 80 then
    return private.invalid('senderName', 'Enter your name (up to 80 characters).');
  end if;
  if not private.is_email(v_sender_email) then
    return private.invalid('senderEmail', 'Enter a valid email address.');
  end if;
  if v_recipient_name is null or char_length(v_recipient_name) > 80 then
    return private.invalid('recipientName', 'Enter the recipient''s name (up to 80 characters).');
  end if;
  if v_recipient_email is not null and not private.is_email(v_recipient_email) then
    return private.invalid('recipientEmail', 'Enter a valid email address for the recipient.');
  end if;
  if v_message is null or char_length(v_message) > 1000 then
    return private.invalid('message', 'Write a personal message (up to 1,000 characters).');
  end if;
  if v_theme not in ('default', 'birthday', 'holiday', 'congratulations') then
    return private.invalid('theme', 'Choose one of the themes.');
  end if;
  if v_animation not in ('confetti', 'fireworks', 'none') then
    return private.invalid('animation', 'Choose one of the animations.');
  end if;
  if v_password is not null and (char_length(v_password) < 4 or char_length(v_password) > 64) then
    return private.invalid('password', 'The password must have 4 to 64 characters.');
  end if;
  -- Only an ISO 8601 time with a time zone is accepted (the browser sends Date.toISOString()).
  -- PostgreSQL would also accept words such as 'tomorrow' or 'now', which are not wanted here.
  if nullif(p_gift ->> 'scheduledFor', '') is not null then
    if (p_gift ->> 'scheduledFor') !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,6})?)?(Z|[+-]\d{2}:\d{2})$' then
      return private.invalid('scheduledFor', 'The delivery time is not a valid date.');
    end if;
    begin
      v_scheduled_for := (p_gift ->> 'scheduledFor')::timestamptz;
    exception when others then
      return private.invalid('scheduledFor', 'The delivery time is not a valid date.');
    end;
  end if;
  if v_scheduled_for is not null
     and (v_scheduled_for <= now() or v_scheduled_for > now() + interval '30 days 10 minutes') then
    return private.invalid('scheduledFor', 'Choose a delivery time within the next 30 days.');
  end if;

  -- The link stays valid for 7 days after the gift becomes available.
  v_expires_at := coalesce(v_scheduled_for, now()) + interval '7 days';

  insert into public.gifts (
    type, store, card_number, pin, code, amount, redeem_link, sender_name, sender_email,
    recipient_name, recipient_email, message, theme, animation, password_hash, scheduled_for,
    expires_at, manage_token_hash
  ) values (
    v_type, v_store, v_card_number, v_pin, v_code, v_amount, v_redeem_link, v_sender_name,
    v_sender_email, v_recipient_name, v_recipient_email, v_message, v_theme, v_animation,
    case when v_password is null then null
         else extensions.crypt(v_password, extensions.gen_salt('bf', 10)) end,
    v_scheduled_for, v_expires_at, private.hash_token(v_token)
  )
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'manageToken', v_token, 'expiresAt', v_expires_at,
                            'scheduledFor', v_scheduled_for);
end
$$;

-- -------------------------------------------------------------------- get_gift
-- What the gift page may show before the gift is unwrapped. The store and the message are hidden
-- while the gift is scheduled, opened, expired or locked, and always when it has a password.
create or replace function public.get_gift(p_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  g        public.gifts;
  v_status text;
  v_teaser boolean;
begin
  if not private.is_uuid(p_id) then
    return jsonb_build_object('error', 'not_found');
  end if;
  select * into g from public.gifts where id = p_id::uuid;
  if not found then
    return jsonb_build_object('error', 'not_found');
  end if;
  v_status := private.gift_status(g);
  v_teaser := v_status = 'ready' and g.password_hash is null;
  return jsonb_build_object(
    'id', g.id, 'status', v_status, 'type', g.type,
    'store', case when v_teaser then g.store end,
    'message', case when v_teaser then g.message end,
    'senderName', g.sender_name, 'recipientName', g.recipient_name,
    'hasPassword', g.password_hash is not null, 'theme', g.theme, 'animation', g.animation,
    'scheduledFor', g.scheduled_for, 'expiresAt', g.expires_at, 'serverTime', now()
  );
end
$$;

-- ----------------------------------------------------------------- unwrap_gift
-- Reveals the card details exactly once. The row is locked, so two simultaneous requests cannot
-- both succeed. Ten wrong passwords lock the gift.
create or replace function public.unwrap_gift(p_id text, p_password text default null) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  g          public.gifts;
  v_status   text;
  v_attempts integer;
  v_token    text;
begin
  if not private.is_uuid(p_id) then
    return jsonb_build_object('error', 'not_found');
  end if;
  select * into g from public.gifts where id = p_id::uuid for update;
  if not found then
    return jsonb_build_object('error', 'not_found');
  end if;
  v_status := private.gift_status(g);
  if v_status <> 'ready' then
    return jsonb_build_object('error', v_status, 'scheduledFor', g.scheduled_for, 'serverTime', now());
  end if;
  if g.password_hash is not null
     and (p_password is null or extensions.crypt(p_password, g.password_hash) <> g.password_hash) then
    update public.gifts set failed_attempts = failed_attempts + 1
     where id = g.id returning failed_attempts into v_attempts;
    if v_attempts >= 10 then
      return jsonb_build_object('error', 'locked');
    end if;
    return jsonb_build_object('error', 'wrong_password', 'attemptsLeft', 10 - v_attempts);
  end if;

  v_token := private.new_token();
  update public.gifts
     set opened_at = now(),
         unwrap_token_hash = private.hash_token(v_token),
         unwrap_token_expires_at = now() + interval '1 hour'
   where id = g.id
  returning * into g;
  return jsonb_build_object('gift', private.gift_details(g), 'unwrapToken', v_token);
end
$$;

-- ----------------------------------------------------------- gift_notification
-- Used by the serverless function /api/send-gift-email. Only the creator has the manage token.
-- A gift can be announced 3 times; one address receives at most 5 announcements per hour.
create or replace function public.gift_notification(p_id text, p_manage_token text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  g        public.gifts;
  v_status text;
  v_recent integer;
begin
  if not private.is_uuid(p_id) then
    return jsonb_build_object('error', 'not_found');
  end if;
  select * into g from public.gifts where id = p_id::uuid for update;
  if not found or g.manage_token_hash <> private.hash_token(p_manage_token) then
    return jsonb_build_object('error', 'not_found');
  end if;
  if g.recipient_email is null then
    return jsonb_build_object('error', 'no_recipient_email');
  end if;
  v_status := private.gift_status(g);
  if v_status in ('opened', 'expired', 'locked') then
    return jsonb_build_object('error', v_status);
  end if;
  if g.notifications_sent >= 3 then
    return jsonb_build_object('error', 'limit_reached');
  end if;
  select count(*) into v_recent from public.gifts
   where lower(recipient_email) = lower(g.recipient_email)
     and last_notified_at > now() - interval '1 hour';
  if v_recent >= 5 then
    return jsonb_build_object('error', 'recipient_limit');
  end if;
  update public.gifts
     set notifications_sent = notifications_sent + 1, last_notified_at = now()
   where id = g.id;
  return jsonb_build_object(
    'id', g.id, 'recipientEmail', g.recipient_email, 'recipientName', g.recipient_name,
    'senderName', g.sender_name, 'senderEmail', g.sender_email,
    'store', case when g.password_hash is null then g.store end,
    'message', case when g.password_hash is null then g.message end,
    'hasPassword', g.password_hash is not null, 'scheduledFor', g.scheduled_for,
    'expiresAt', g.expires_at, 'serverTime', now()
  );
end
$$;

-- ------------------------------------------------------ gift_details_for_email
-- Used by /api/send-gift-details right after unwrapping: valid for 1 hour, at most 3 emails.
create or replace function public.gift_details_for_email(p_id text, p_unwrap_token text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  g public.gifts;
begin
  if not private.is_uuid(p_id) then
    return jsonb_build_object('error', 'not_found');
  end if;
  select * into g from public.gifts where id = p_id::uuid for update;
  if not found or g.unwrap_token_hash is null or g.unwrap_token_hash <> private.hash_token(p_unwrap_token) then
    return jsonb_build_object('error', 'not_found');
  end if;
  if g.unwrap_token_expires_at <= now() then
    return jsonb_build_object('error', 'token_expired');
  end if;
  if g.detail_emails_sent >= 3 then
    return jsonb_build_object('error', 'limit_reached');
  end if;
  update public.gifts set detail_emails_sent = detail_emails_sent + 1 where id = g.id;
  return private.gift_details(g);
end
$$;

-- ---------------------------------------------------------- gift_opened_notice
-- Used by /api/gift-opened: the sender is told once that the gift has been opened.
create or replace function public.gift_opened_notice(p_id text, p_unwrap_token text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  g public.gifts;
begin
  if not private.is_uuid(p_id) then
    return jsonb_build_object('error', 'not_found');
  end if;
  select * into g from public.gifts where id = p_id::uuid for update;
  if not found or g.unwrap_token_hash is null or g.unwrap_token_hash <> private.hash_token(p_unwrap_token) then
    return jsonb_build_object('error', 'not_found');
  end if;
  if g.unwrap_token_expires_at <= now() then
    return jsonb_build_object('error', 'token_expired');
  end if;
  if g.opened_notice_sent then
    return jsonb_build_object('error', 'already_sent');
  end if;
  update public.gifts set opened_notice_sent = true where id = g.id;
  return jsonb_build_object(
    'id', g.id, 'senderEmail', g.sender_email, 'senderName', g.sender_name,
    'recipientName', g.recipient_name, 'store', g.store, 'openedAt', g.opened_at
  );
end
$$;

-- ----------------------------------------------------------------- purge_gifts
-- Deletes gifts one day after they were opened or expired. Schedule it, for example, with pg_cron:
--   select cron.schedule('purge-gifts', '0 3 * * *', 'select public.purge_gifts()');
create or replace function public.purge_gifts() returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_count integer;
begin
  delete from public.gifts
   where coalesce(opened_at, expires_at) < now() - interval '1 day';
  get diagnostics v_count = row_count;
  return v_count;
end
$$;

-- ------------------------------------------------------------------ privileges
revoke all on function public.create_gift(jsonb) from public;
revoke all on function public.get_gift(text) from public;
revoke all on function public.unwrap_gift(text, text) from public;
revoke all on function public.gift_notification(text, text) from public;
revoke all on function public.gift_details_for_email(text, text) from public;
revoke all on function public.gift_opened_notice(text, text) from public;
revoke all on function public.purge_gifts() from public, anon, authenticated;

grant execute on function public.create_gift(jsonb) to anon, authenticated;
grant execute on function public.get_gift(text) to anon, authenticated;
grant execute on function public.unwrap_gift(text, text) to anon, authenticated;
grant execute on function public.gift_notification(text, text) to anon, authenticated;
grant execute on function public.gift_details_for_email(text, text) to anon, authenticated;
grant execute on function public.gift_opened_notice(text, text) to anon, authenticated;
grant execute on function public.purge_gifts() to service_role;
