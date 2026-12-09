# Email setup with Resend

ReGift sends three emails. This guide shows how to set up [Resend](https://resend.com), the email
service the app uses, how to send from your own domain, and how to change the emails.

Emails are optional. Without them you can still create gifts, share the link and open gifts.

---

## The three emails

| Email | Sent to | When | Subject | Code |
|-------|---------|------|---------|------|
| Gift link | the recipient | the sender clicks **Send via Email** or **Schedule Email** on the Share page | `🎁 <sender> sent you a gift` | `api/send-gift-email.js` |
| Card details | the address the recipient types in | the recipient clicks **Email Gift Card Details** after unwrapping | `Your <store> gift card details` | `api/send-gift-details.js` |
| Gift opened | the sender | automatically, when the gift is unwrapped | `🎉 <recipient> opened your gift` | `api/gift-opened.js` |

What each email contains:

- **Gift link:** the sender's name, the store (unless the gift has a password), the personal message
  (unless the gift has a password), an **Unwrap your gift** button, the opening time if the gift is
  scheduled, a note that the sender will share the password separately (if there is one), and the
  date until which the link works.
- **Card details:** a table with the store, the balance, the card number and PIN or the code, a
  **Redeem gift card** button when a redeem link was given, and the personal message. The password is
  never included.
- **Gift opened:** the recipient's name, the store and the time it was opened.

If the gift has a delivery time, the gift-link email is scheduled at Resend and leaves at that time.
If the gift opens within the next 2 minutes, the email is sent right away.

---

## Step 1: Create a Resend account and API key

1. Go to [resend.com](https://resend.com) and sign up (free). Confirm your email address.
2. In the dashboard open **API Keys** and click **Create API Key**.
3. Give it a name, for example `ReGift`. Leave the permission on **Full access** or choose
   **Sending access**, which is all ReGift needs.
4. Click **Add** and copy the key. It starts with `re_`. Resend shows it only once.
5. Put it into `.env.local` (and later into Vercel):

   ```bash
   RESEND_API_KEY=re_your_key
   ```

> Keep this key secret. Never put it in a file that goes to GitHub, in a chat or in a screenshot. If
> it leaks, delete it in **API Keys** and create a new one.

---

## Step 2: Choose the sender address

### Option A: Quick test without a domain

Use the test address Resend gives every account:

```bash
FROM_EMAIL=onboarding@resend.dev
FROM_NAME=ReGift
```

With this address Resend **only delivers to the email address of your own Resend account**. So while
testing, use that address as the recipient email and as the sender email in the gift form.

### Option B: Your own domain (to email anyone)

You need a domain you own, for example `mydomain.com`. Resend suggests registrars such as
[Cloudflare](https://www.cloudflare.com/products/registrar/) or [Namecheap](https://www.namecheap.com).

1. In the Resend dashboard open **Domains** and click **Add Domain**.
2. Enter the domain. Resend recommends a subdomain for sending, for example
   `mail.mydomain.com`, so the emails do not affect the reputation of your main domain.
3. Pick the region closest to most of your recipients.
4. Resend now shows a list of DNS records (on the **Records** tab). They are usually:
   - a **TXT** record for DKIM (name like `resend._domainkey`), which proves the emails are yours,
   - an **MX** record and a **TXT** record for SPF on a `send` subdomain, which handle bounces.

   Copy each record **exactly** as Resend shows it.
5. Sign in at the company where your domain is registered (or where its DNS is managed), open the
   DNS settings and add every record. Some providers have an **Auto configure** button in Resend that
   adds the records for you.
   - On Cloudflare, turn the orange cloud (proxy) **off** for any CNAME record from Resend.
6. Wait. Most domains verify within 15 minutes, but it can take up to 72 hours. You can check the
   records with Resend's [dns.email](https://dns.email/) tool, and click **Restart verification** in
   Resend if it is still pending after that time.
7. When the domain shows **Verified**, set the sender address on that domain:

   ```bash
   FROM_EMAIL=gifts@mail.mydomain.com
   FROM_NAME=ReGift
   REPLY_TO_EMAIL=support@mydomain.com   # optional: where replies go
   ```

   If you verified a subdomain such as `mail.mydomain.com`, the address must be on that subdomain.
   `gifts@mydomain.com` would be refused.
8. Optional but recommended: add a **DMARC** record as Resend explains after verification. It helps
   your emails stay out of spam.

---

## Step 3: Set the link address

The gift-link email contains a link to the gift page. Set the address of your website so the link is
always right:

```bash
SITE_URL=https://regift.vercel.app
```

Leave it empty on your computer; the app then uses `http://localhost:5173` automatically.

---

## Step 4: Test

1. Restart `npm run dev` after changing `.env.local`.
2. Create a gift with your own email as the recipient and click **Send via Email**.
3. The button should change to **Email Sent** (or **Email Scheduled**).
4. Check your inbox and the spam folder.
5. In the Resend dashboard open **Emails** to see every email with its status (delivered, scheduled,
   bounced, and so on).

For a full test of all emails, see [TESTING.md](TESTING.md).

---

## Limits to know

**Resend free plan:** 3,000 emails per month and at most 100 per day
([Resend pricing](https://resend.com/docs/knowledge-base/what-is-resend-pricing)). Paid plans have no
daily limit.

**Scheduling:** Resend can schedule an email up to 30 days ahead
([Resend docs](https://resend.com/docs/dashboard/emails/schedule-email)). ReGift allows delivery
times up to 30 days ahead, so this always fits.

**ReGift's own limits** (they stop the email buttons from being misused):

| Email | Limit |
|-------|-------|
| Gift link | 3 per gift, and 5 per recipient address per hour |
| Card details | 3 per gift, only within 1 hour after unwrapping |
| Gift opened | 1 per gift |

The gift-link email cannot be sent for a gift that is already opened, expired or locked.

*The Resend details above were rephrased from the linked Resend pages for licensing reasons.*

---

## Changing the emails

All three emails are in `server/templates.js`. Each one has an HTML version and a plain-text version.
Change both so they stay the same.

| What to change | Where in `server/templates.js` |
|----------------|--------------------------------|
| Header with the ReGift logo text, background colours, footer text | the `layout()` function |
| Button colour and style | the `button()` function |
| Style of the quoted personal message | the `quote()` function |
| Gift-link email text and subject | `giftNotificationEmail()` |
| Card-details email text and subject | `giftDetailsEmail()` |
| Gift-opened email text and subject | `giftOpenedEmail()` |
| Date format in the emails | `formatTime()` (uses the recipient's or sender's time zone) |

Rules to keep:

- Wrap every value that comes from a user (names, message, store, codes) in `escapeHtml()` (or
  `paragraph()` for text with line breaks). This stops anyone from putting links or HTML into an
  email.
- Use inline `style="..."` attributes. Many email programs ignore `<style>` blocks and CSS files.
- Keep the width at about 600 px so the email looks good on phones.

To see a change, run `npm run dev`, create a gift and send the email to yourself.

The sender name in the "From" field comes from `FROM_NAME`, and replies go to `REPLY_TO_EMAIL`
(see `server/config.js` and `server/mailer.js`).

---

## Problems

| Message or problem | What to do |
|--------------------|------------|
| "Email sending is not configured on the server." | `RESEND_API_KEY` is missing. Add it and restart `npm run dev` (or redeploy on Vercel). |
| "The email service could not send the email. Please try again later." | Resend refused the email. Open **Logs** in the Resend dashboard to see why. Common causes: the key is wrong or was deleted, `FROM_EMAIL` is not on a verified domain, or you use `onboarding@resend.dev` and the recipient is not your own Resend address. |
| "No recipient email was entered. Please share the link instead." | The gift was created without a recipient email. Share the link, or create the gift again with the email. |
| "The email limit for this gift has been reached." | The limit in the table above was reached. Share the link instead. |
| "Too many emails were sent to this address in the last hour. Please try again later." | 5 gift-link emails went to this address in the last hour. Wait an hour. |
| "This page was opened more than an hour ago. Emailing the details is no longer possible." | The card details can only be emailed within 1 hour after unwrapping. |
| The email went to spam | Normal for `onboarding@resend.dev`. Use your own verified domain and add DMARC. |
| The scheduled email has not arrived | It leaves at the delivery time. Check **Emails** in Resend: it shows as scheduled until then. |
| The link in the email opens the wrong website | Set `SITE_URL` to your website address and redeploy. |
| The domain stays "Pending" in Resend | Compare each DNS record letter by letter with Resend, turn off the Cloudflare proxy for CNAME records, wait, then click **Restart verification**. |
