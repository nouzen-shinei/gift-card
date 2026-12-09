# Testing ReGift by hand

This checklist tests every feature of ReGift in the browser. It works on your computer
(`npm run dev`, http://localhost:5173) and on the live site.

Before you start:

- The database is set up ([SUPABASE_SETUP.md](SUPABASE_SETUP.md)).
- For the email tests, Resend is set up ([EMAIL_SETUP.md](EMAIL_SETUP.md)). With
  `onboarding@resend.dev` as the sender, use the email address of your Resend account everywhere.
- Use two browser windows: a normal one for the **sender** and a private (incognito) one for the
  **recipient**.

---

## 0. Automatic checks

Run these in the project folder first. Each must finish without errors.

```bash
npm run lint        # code style
npm run typecheck   # types of the website, the config and the server functions
npm run build       # production build
```

---

## Test data

Use made-up card details, never real ones.

| Field | Physical card | Digital code |
|-------|---------------|--------------|
| Store | `Amazon` | `Steam` |
| Card number | `1234-5678-9012-3456` | |
| PIN | `1234` | |
| Gift card code | | `TEST-CODE-12345` |
| Amount | `₹500` | `$20 Steam Wallet` |
| Redeem link | `amazon.in/redeem` (the app adds `https://`) | `https://store.steampowered.com/account/redeemwalletcode` |
| Your name / email | `Test Sender` / your email | same |
| Recipient name / email | `Test Friend` / your email | same |
| Message | `Happy birthday! 🎂` | a message with several lines |

The amount is free text, so all of these work: `$50.00`, `€25`, `800 Robux`, `1000 V-Bucks`,
`100 Points`.

---

## 1. Create a gift

| # | Do this | Expected result |
|---|---------|-----------------|
| 1.1 | Click **Create Your Gift**, choose **Physical Card**, fill in step 1 and click **Next** | Step 2 opens |
| 1.2 | Fill in step 2 and click **Next** | Step 3 opens |
| 1.3 | Choose a theme and an animation, click **Create Gift Card** | The Share page: "Your gift is ready to share!" |
| 1.4 | Repeat with **Digital Code** | Same result |
| 1.5 | Click **Back** on step 2 or 3 | The previous step, with your data still filled in |

**Form checks** (each should show a red message under the field and not continue):

| # | Do this | Expected message |
|---|---------|------------------|
| 1.6 | Leave the store empty | "Store name is required" |
| 1.7 | Physical card without card number | "Card number is required" |
| 1.8 | Digital code without code | "Gift card code is required" |
| 1.9 | Redeem link `not a link` | "Enter a valid web address, for example https://www.amazon.in/redeem" |
| 1.10 | Sender email `test@` | "Please enter a valid email address" |
| 1.11 | Tick **Include recipient's email** but enter `abc` | "Please enter a valid recipient email address" |
| 1.12 | Leave the message empty | "Please add a personal message" |
| 1.13 | Tick **Password protect this gift card** and enter `abc` | "Use 4 to 64 characters" |
| 1.14 | Tick **Schedule delivery for a future date** and pick a time 2 minutes from now | "Choose a time at least 5 minutes from now" |
| 1.15 | Pick a delivery time 31 days ahead | "Choose a time within the next 30 days" |

---

## 2. Share page

| # | Do this | Expected result |
|---|---------|-----------------|
| 2.1 | Click **Copy Link** | The button shows **Copied**; the link looks like `.../gift/<long id>` |
| 2.2 | Click **Share via WhatsApp** | WhatsApp opens with "Test Sender sent you a gift on ReGift! Open it here: ..." and no password |
| 2.3 | Click **Preview Gift** | The gift as the recipient sees it, marked as a preview. Unwrapping it shows "Preview only: the recipient sees these details once." |
| 2.4 | After the preview, open the real link in the private window | The gift can still be unwrapped (the preview did not use it up) |
| 2.5 | Copy the `/share` address into the private window | You are sent to the home page (the Share page only works in the tab that created the gift) |
| 2.6 | Create a gift **without** recipient email | **Send via Email** is greyed out and cannot be clicked |

---

## 3. Open a gift (recipient)

| # | Do this | Expected result |
|---|---------|-----------------|
| 3.1 | Open the link in the private window | The wrapped gift with the sender's name and "Click to unwrap your gift card" |
| 3.2 | Click **Unwrap Your Gift** | The animation you chose, then the card details with copy buttons and "These details are shown only once. Copy them or email them to yourself now." |
| 3.3 | Click a **Copy** button | The value is copied |
| 3.4 | Click **Redeem Gift Card** | The redeem link opens in a new tab with `https://` |
| 3.5 | Reload the page | "This Gift Has Been Opened". The details are not shown again. |
| 3.6 | Open `/gift/12345` | "Gift Not Found" |
| 3.7 | Open `/some-page-that-does-not-exist` | The ReGift "Page Not Found" page |

Repeat 3.2 with each animation (**confetti**, **fireworks**, **none**) and each theme (**Classic**,
**Birthday**, **Holiday**, **Congrats**). If your system has "reduce motion" turned on, no animation
is shown; that is intended.

---

## 4. Password

Create a gift with the password `secret123`.

| # | Do this | Expected result |
|---|---------|-----------------|
| 4.1 | On the Share page | A password box with **Copy password**, telling you to share it separately |
| 4.2 | Open the link | "This gift is password protected" with a password field. The store and message are hidden. |
| 4.3 | Enter `wrong` | "Incorrect password. 9 attempts left." |
| 4.4 | Enter `secret123` | The gift opens |
| 4.5 | New gift: enter a wrong password 10 times | "This Gift Is Locked". The right password no longer works. |
| 4.6 | Check the gift-link email and the WhatsApp text | The password is not in them |

---

## 5. Scheduled delivery

Create a gift with a delivery time 6 minutes from now.

| # | Do this | Expected result |
|---|---------|-----------------|
| 5.1 | On the Share page | A countdown, and the email button says **Schedule Email** |
| 5.2 | Click **Schedule Email** | **Email Scheduled**. In Resend's **Emails** page the email shows as scheduled. |
| 5.3 | Open the link before the time | A countdown; the gift cannot be opened yet |
| 5.4 | Wait until the countdown ends | The page reloads by itself and the gift can be unwrapped |
| 5.5 | Check your inbox after the delivery time | The gift-link email arrives at about that time and shows the opening time |

---

## 6. Emails

| # | Do this | Expected result |
|---|---------|-----------------|
| 6.1 | Share page: **Send via Email** | **Email Sent**. The email "🎁 Test Sender sent you a gift" arrives with an **Unwrap your gift** button that opens the gift. |
| 6.2 | Reload the Share page and click **Send via Email** again; repeat until 4 emails were tried | The first 3 are sent; the 4th shows "The email limit for this gift has been reached." |
| 6.3 | Unwrap the gift | The sender gets "🎉 Test Friend opened your gift" |
| 6.4 | After unwrapping click **Email Gift Card Details**, enter a name and email, click **Send Email** | "Email Sent!". The email "Your Amazon gift card details" has the store, balance, card number and PIN (or code), the redeem button and the message, but no password. |
| 6.5 | In the details window enter `abc` as email | "Please enter a valid email address." |
| 6.6 | Close the window, open **Email Gift Card Details** again and send; repeat until 4 sends were tried | The first 3 are sent; the 4th shows "The email limit for this gift has been reached." |
| 6.7 | Wait more than 1 hour after unwrapping (without reloading), then try to email the details | "This page was opened more than an hour ago. Emailing the details is no longer possible." |
| 6.8 | Use a name and message with `<b>bold</b>` and emojis | The email shows the text as typed (no bold), emojis display correctly |
| 6.9 | A message with several lines | The line breaks are kept in the email |

Look in the spam folder if an email is missing, and check Resend's **Emails** page.

---

## 7. Expiry and locked state (quick way)

Waiting 7 days for a link to expire is not practical. You can change the gift in the Supabase
**SQL Editor** instead. Replace `<gift-id>` with the id from the link.

```sql
-- make the link expired
update public.gifts set expires_at = now() - interval '1 minute' where id = '<gift-id>';

-- lock the gift (as after 10 wrong passwords)
update public.gifts set failed_attempts = 10 where id = '<gift-id>';
```

| # | Do this | Expected result |
|---|---------|-----------------|
| 7.1 | Make the link expired and open it | "This Gift Link Has Expired" |
| 7.2 | Lock the gift and open it | "This Gift Is Locked" |
| 7.3 | Try **Send via Email** for an expired gift | "The gift link has expired." |

---

## 8. Phone and accessibility

| # | Do this | Expected result |
|---|---------|-----------------|
| 8.1 | Open the site on a phone, or press `F12` and turn on the device toolbar | All pages fit the screen; no sideways scrolling |
| 8.2 | Use only the keyboard (`Tab`, `Enter`, `Space`) to create and open a gift | Every button and field can be reached and used |
| 8.3 | Open an email on a phone | The email fits the screen |

---

## When something fails

1. Press `F12` and look at the **Console** tab for red errors.
2. In the **Network** tab click the failed request (to `/api/...` or to `supabase.co`) and read the
   **Response**. It contains an error code such as `limit_reached` or `email_not_configured`.
3. Online: check the **Logs** tab in Vercel and the **Logs** page in Resend.
4. Look up the message in the "Problems" tables of [EMAIL_SETUP.md](EMAIL_SETUP.md),
   [SUPABASE_SETUP.md](SUPABASE_SETUP.md), [DEPLOYMENT.md](DEPLOYMENT.md) or the README.
