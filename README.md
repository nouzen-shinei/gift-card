# 🎁 ReGift

**Live website:** [https://regift.vercel.app](https://regift.vercel.app)

ReGift lets you pass on a gift card you will not use as a personal digital gift.

You type in the gift card details, write a message, choose a theme and an animation, and get a link.
You send the link to a friend. Your friend opens it, "unwraps" the gift with a small celebration and
sees the gift card details. The details can be seen **only once**, so the card cannot be used twice by
accident.

---

## Guides

This README gets you from zero to a running app. The `docs/` folder has a detailed guide for each part:

| Guide | Read it when you want to |
|-------|--------------------------|
| [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) | set up the database, check it works, look at the gifts, clean up old gifts |
| [docs/EMAIL_SETUP.md](docs/EMAIL_SETUP.md) | set up Resend, send from your own domain, change the email texts and design |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | put the site online with Vercel, use your own domain, find errors online |
| [docs/TESTING.md](docs/TESTING.md) | test every feature by hand with a step-by-step checklist |

---

## Contents

1. [What the app does](#1-what-the-app-does)
2. [How a gift works, step by step](#2-how-a-gift-works-step-by-step)
3. [What the project is built with](#3-what-the-project-is-built-with)
4. [What you need before you start](#4-what-you-need-before-you-start)
5. [Run the project on your computer](#5-run-the-project-on-your-computer)
6. [Put the website online with Vercel](#6-put-the-website-online-with-vercel)
7. [All settings (environment variables)](#7-all-settings-environment-variables)
8. [Commands](#8-commands)
9. [Rules and limits](#9-rules-and-limits)
10. [Project folders and files](#10-project-folders-and-files)
11. [How it works inside](#11-how-it-works-inside)
12. [Security](#12-security)
13. [Deleting old gifts automatically](#13-deleting-old-gifts-automatically)
14. [Problems and how to fix them](#14-problems-and-how-to-fix-them)

---

## 1. What the app does

- **Two kinds of gift cards:** a physical card (card number and an optional PIN) or a digital code.
  You can also add the amount (for example `₹500` or `$50`) and the link where the card is redeemed.
- **Personal touch:** your name, the recipient's name and a personal message.
- **4 themes:** Classic 🎁, Birthday 🎂, Holiday 🎄 and Congrats 🎉.
- **3 animations** when the gift is opened: confetti, fireworks or none.
- **Optional password:** the recipient must enter it to open the gift. After 10 wrong tries the gift
  is locked.
- **Optional delivery time:** the gift opens at a time you choose, from 5 minutes to 30 days ahead.
  Until then the gift page shows a countdown.
- **Sharing:** copy the link, send it on WhatsApp, or let ReGift email it to the recipient. If you set
  a delivery time, the email is sent at that time.
- **Emails:**
  - to the recipient, with the gift link
  - to an address the recipient chooses, with the card details (so they can keep them)
  - to you (the sender), when your gift is opened
- **Safety:** the link works for 7 days, and the card details are shown only once. The password is
  never put in a link, an email or a WhatsApp message. You share it yourself, for example by phone.

---

## 2. How a gift works, step by step

**The sender:**

1. Opens the website and clicks **Create Your Gift**.
2. **Step 1, Gift Card Details:** chooses *Physical Card* or *Digital Code* and fills in the store,
   the card number and PIN (or the code), and optionally the amount and the redeem link.
3. **Step 2, Recipient Information:** fills in their own name and email, the recipient's name, the
   recipient's email (optional) and a message.
4. **Step 3, Customize Experience:** chooses a theme and an animation, and optionally a password and a
   delivery time, then clicks **Create Gift Card**.
5. Lands on the **Share** page. From there they can:
   - copy the link,
   - click **Send via Email** (or **Schedule Email** when a delivery time is set),
   - click **Share via WhatsApp**,
   - copy the password (if one was set) to send it separately,
   - click **Preview Gift** to see what the recipient will see. The preview does not use up the gift.

**The recipient:**

1. Opens the link `https://<website>/gift/<gift-id>`.
2. If a delivery time was set and it has not come yet, sees a countdown.
3. Enters the password, if the gift has one.
4. Clicks **Unwrap Your Gift**, sees the animation and the card details, and can copy them.
5. Can click **Email Gift Card Details** to email the details to themselves (within 1 hour, up to 3
   times).
6. The sender gets an email saying the gift was opened.

After that the link only says "This gift has already been opened".

---

## 3. What the project is built with

| Part | Tool | What it does here |
|------|------|-------------------|
| Website | [React 19](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Vite 8](https://vite.dev) | The pages you see in the browser |
| Design | [Tailwind CSS 3](https://tailwindcss.com), [lucide-react](https://lucide.dev) icons | Styles and icons |
| Database | [Supabase](https://supabase.com) (PostgreSQL) | Stores the gifts and checks every rule |
| Emails | [Resend](https://resend.com) | Sends the three kinds of email |
| Hosting | [Vercel](https://vercel.com) | Hosts the website and the 3 small server functions in `api/` |

You only need free accounts for all of these.

---

## 4. What you need before you start

### Programs on your computer

| Program | Version | How to check | Where to get it |
|---------|---------|--------------|-----------------|
| Node.js (includes npm) | **20.19 or newer** | `node -v` | [nodejs.org](https://nodejs.org) (choose the "LTS" version) |
| Git | any recent version | `git --version` | [git-scm.com](https://git-scm.com/downloads) |
| A code editor (optional) | | | for example [VS Code](https://code.visualstudio.com) |

Open a terminal (on macOS: the *Terminal* app, on Windows: *PowerShell*) and run the commands in the
"How to check" column. If you see a version number, the program is installed.

### Free online accounts

| Account | Needed for | Required? |
|---------|-----------|-----------|
| [Supabase](https://supabase.com) | The database | **Yes** |
| [Resend](https://resend.com) | Sending emails | Only if you want the email buttons to work |
| [Vercel](https://vercel.com) | Putting the website online | Only if you want it online |
| [GitHub](https://github.com) | Getting the code, and connecting it to Vercel | Yes |

Without Resend the app still works: you can create gifts, share the link, and open gifts. Only the
email buttons show an error.

---

## 5. Run the project on your computer

### Step 1: Download the code

```bash
git clone https://github.com/nouzen-shinei/gift-card.git
cd gift-card
```

> The repository is private. You need to be invited to it on GitHub, and Git will ask you to sign in.

### Step 2: Install the packages

```bash
npm install
```

This downloads everything the project needs into a folder called `node_modules`. It takes a minute
the first time.

### Step 3: Create the database in Supabase

1. Sign in at [supabase.com/dashboard](https://supabase.com/dashboard) and click **New project**.
2. Pick any name, choose a database password (save it somewhere) and a region close to you, then
   click **Create new project**. Wait until the project is ready (about 1 to 2 minutes).
3. In the left menu open **SQL Editor**, then click **New query**.
4. Open the file `supabase/schema.sql` from this project in your editor, copy **all** of it, and
   paste it into the SQL Editor.
5. Click **Run**. You should see "Success. No rows returned".

This creates the `gifts` table and all the database functions the app uses. Running the file again
later is safe; it updates what already exists and does not delete gifts.

To check that it worked, see [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md#step-3-check-that-it-worked).

### Step 4: Copy your Supabase keys

1. In the Supabase dashboard open **Project Settings** (the gear icon), then **API Keys**.
   You can also click the **Connect** button at the top of the project.
2. Copy two values:
   - the **Project URL**, which looks like `https://abcdefghijklmnop.supabase.co`
     (shown in the **Connect** dialog and under **Project Settings > Data API**)
   - the **publishable key**, which starts with `sb_publishable_`.
     Older projects can also use the legacy **anon** key, a long text starting with `eyJ`.

> ⚠️ **Never** use the **secret** key (`sb_secret_...`) or the **service_role** key. The app does not
> need them, and they give full access to your database.

### Step 5: Set up Resend for emails (optional)

1. Sign up at [resend.com](https://resend.com).
2. Open **API Keys**, click **Create API Key**, give it a name and copy the key (it starts with `re_`).
   You will only see it once.
3. Choose the sender address:
   - **For a quick test:** use `onboarding@resend.dev`. Resend then only delivers to the email address
     you signed up with, so use that address as the recipient while testing.
   - **To email anyone:** open **Domains**, click **Add Domain**, add your own domain (for example
     `mydomain.com`) and add the DNS records Resend shows you at your domain provider. When the domain
     shows **Verified**, you can send from any address on it, for example `gifts@mydomain.com`.
     [docs/EMAIL_SETUP.md](docs/EMAIL_SETUP.md) explains this step by step.

The free Resend plan allows 3,000 emails per month and 100 per day.

### Step 6: Create the settings file `.env.local`

In the project folder, copy the example file:

```bash
cp .env.example .env.local
```

(On Windows PowerShell: `Copy-Item .env.example .env.local`)

Open `.env.local` in your editor and fill in your values:

```bash
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxxx

RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
FROM_EMAIL=onboarding@resend.dev
FROM_NAME=ReGift
REPLY_TO_EMAIL=
SITE_URL=
```

Leave `REPLY_TO_EMAIL` and `SITE_URL` empty if you do not need them. Section
[7](#7-all-settings-environment-variables) explains every setting.

> `.env.local` holds your keys. It is listed in `.gitignore`, so Git will not upload it. Never share
> it or commit it.

### Step 7: Start the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. The email functions in `api/`
also run with this one command, under `http://localhost:5173/api/...`.

To stop the app, press `Ctrl + C` in the terminal.

### Step 8: Try it out

1. Click **Create Your Gift** and fill in all three steps. Use your own email as the recipient email.
2. On the Share page, click **Preview Gift** to see the gift as the recipient will.
3. Click **Send via Email** and check your inbox (and the spam folder).
4. Open the gift link in a private browser window and unwrap the gift.
5. Check that you received the "your gift was opened" email at the sender address.
6. Open the link again: it now says the gift has already been opened.

For a full checklist of every feature (passwords, scheduled gifts, email limits, expired links), see
[docs/TESTING.md](docs/TESTING.md).

---

## 6. Put the website online with Vercel

### Option A: With the Vercel website (easiest)

1. Push the code to your GitHub repository (see the end of this section).
2. Sign in at [vercel.com](https://vercel.com) with GitHub and click **Add New... > Project**.
3. Choose the repository and click **Import**. Vercel detects **Vite** by itself; keep the default
   build settings (build command `npm run build`, output folder `dist`).
4. Open **Environment Variables** and add the same names and values as in your `.env.local`
   (see [section 7](#7-all-settings-environment-variables)). Set `SITE_URL` to your website address,
   for example `https://regift.vercel.app`.
5. Click **Deploy**. After about a minute Vercel shows your website address.

From now on, every push to the `main` branch updates the website automatically.

> If you change an environment variable later, open **Deployments** and click **Redeploy**. The
> `VITE_...` values are built into the website, so they only change after a new build.

### Option B: From the terminal

```bash
npm install -g vercel     # install the Vercel command line tool once
vercel login              # sign in
vercel link               # connect this folder to a Vercel project
npm run deploy            # build and publish (runs "vercel --prod")
```

Add the environment variables in the Vercel dashboard under **Settings > Environment Variables**
before the first deploy.

[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) has more detail: your own domain, checks to run after each
deployment, and how to read the logs when something fails online.

### What `vercel.json` does

- Sends every address except `/api/...` to the app, so links like `/gift/<id>` work after a page
  reload.
- Adds security headers. The Content Security Policy only allows the browser to talk to the website
  itself and to `https://*.supabase.co`. If you use a custom domain for Supabase, add it to
  `connect-src` in `vercel.json`.

### Pushing your changes to GitHub

```bash
git add .
git commit -m "Describe your change"
git push
```

---

## 7. All settings (environment variables)

| Name | Required? | Used by | What to put |
|------|-----------|---------|-------------|
| `VITE_SUPABASE_URL` | **Yes** | website and server functions | Your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | **Yes** | website and server functions | Supabase publishable key (`sb_publishable_...`) or legacy anon key (`eyJ...`) |
| `RESEND_API_KEY` | For emails | server functions only (secret) | Resend API key (`re_...`) |
| `FROM_EMAIL` | For emails | server functions | Sender address on a domain verified in Resend. Default: `onboarding@resend.dev` |
| `FROM_NAME` | No | server functions | Sender name. Default: `ReGift` |
| `REPLY_TO_EMAIL` | No | server functions | Address that replies go to |
| `SITE_URL` | Recommended online | server functions | Public website address used in email links, for example `https://regift.vercel.app`. If empty, the address of the current request is used |

Good to know:

- Names that start with `VITE_` are put into the website code, so anyone can read them. That is fine
  for the Supabase URL and the publishable key: the database only lets them call the ReGift
  functions (see [Security](#12-security)).
- `RESEND_API_KEY` is secret. It is only read by the server functions and never reaches the browser.
- The server functions also accept `SUPABASE_URL` and `SUPABASE_ANON_KEY` instead of the `VITE_`
  names, if you prefer to set them separately.

---

## 8. Commands

Run these in the project folder.

| Command | What it does |
|---------|--------------|
| `npm install` | Installs the packages (do this first) |
| `npm run dev` | Starts the app with the email functions at http://localhost:5173 |
| `npm run build` | Checks the TypeScript types and builds the website into `dist/` |
| `npm run preview` | Serves the built website at http://localhost:4173 (without the email functions) |
| `npm run lint` | Checks the code style with ESLint (fails on any warning) |
| `npm run typecheck` | Checks the types of the website, the config and the server functions |
| `npm run deploy` | Publishes to Vercel (`vercel --prod`) |

---

## 9. Rules and limits

These rules are checked by the form in the browser **and** again by the database.

| What | Rule |
|------|------|
| Store name | required, up to 80 characters |
| Card number (physical card) | required, up to 64 characters |
| PIN (physical card) | optional, up to 32 characters |
| Code (digital card) | required, up to 200 characters |
| Amount | optional free text, up to 40 characters (for example `₹500`, `$50`, `800 Robux`) |
| Redeem link | optional, must be a web address; `https://` is added if missing; up to 500 characters |
| Names | required, up to 80 characters each |
| Emails | must look like `name@example.com`, up to 254 characters. The recipient email is optional |
| Message | required, up to 1000 characters |
| Password | optional, 4 to 64 characters |
| Wrong password tries | 10, then the gift is locked |
| Delivery time | optional, from 5 minutes to 30 days from now (the 5-minute minimum is checked by the form only) |
| Link valid for | 7 days after the gift becomes available (the delivery time, or the creation time) |
| Card details | shown once; after unwrapping the gift counts as opened |
| Email with the gift link | up to 3 times per gift, and up to 5 per recipient address per hour |
| Email with the card details | within 1 hour after unwrapping, up to 3 times |
| "Gift opened" email to the sender | sent once |

---

## 10. Project folders and files

```
gift-card/
├── api/                      Server functions (run on Vercel, and by "npm run dev" locally)
│   ├── send-gift-email.js      emails the gift link to the recipient
│   ├── send-gift-details.js    emails the card details to the recipient
│   └── gift-opened.js          tells the sender that the gift was opened
├── server/                   Code shared by the server functions
│   ├── config.js               reads the environment variables
│   ├── http.js                 request reading, answers, input checks
│   ├── database.js             calls the Supabase database functions
│   ├── mailer.js               sends emails with Resend
│   └── templates.js            the HTML and text of the three emails
├── src/                      The website (React)
│   ├── main.tsx                starting point
│   ├── App.tsx                 the pages and their addresses
│   ├── components/             the pages and their parts (see below)
│   ├── lib/                    database calls, email calls, form rules, formatting, themes
│   ├── context/                remembers the gift you just created (for the Share page)
│   └── types/                  shared TypeScript types
├── supabase/
│   └── schema.sql              the database: table, functions and permissions
├── docs/                     Detailed guides
│   ├── SUPABASE_SETUP.md       database setup, checks and clean-up
│   ├── EMAIL_SETUP.md          Resend, own domain, changing the emails
│   ├── DEPLOYMENT.md           Vercel, own domain, checks and logs
│   └── TESTING.md              manual test checklist
├── public/                   Icons and the web app manifest
├── .env.example              Example settings (copy to .env.local)
├── vercel.json               Vercel settings: page routing and security headers
├── vite.config.ts            Vite settings, and the local /api server for "npm run dev"
├── tailwind.config.js        Tailwind CSS settings
├── eslint.config.js          Code style rules
└── tsconfig*.json            TypeScript settings (website, config files, server functions)
```

### Pages

| Address | Component | What it shows |
|---------|-----------|---------------|
| `/` | `LandingPage.tsx` | Home page with the three steps and the features |
| `/create` | `GiftCardForm.tsx` | The three-step form |
| `/share` | `SharePage.tsx` | Link, email, WhatsApp, password and preview buttons |
| `/gift/<id>` | `GiftPage.tsx` | The recipient's gift page (countdown, password, unwrapping, details) |
| `/gift/<id>?preview=true` | `GiftPage.tsx` | The sender's preview (only in the browser tab that created the gift) |
| anything else | `NotFound.tsx` | "Page Not Found" |

Other components: `GiftDetailsView` (the card details with copy buttons), `EmailDetailsModal` (the
"email me the details" window), `Celebration` (confetti and fireworks), `CountdownTimer`, `Footer`
and `ui.tsx` (small shared pieces).

---

## 11. How it works inside

```mermaid
flowchart LR
    B[Browser<br/>React app] -- "create / view / unwrap gift" --> DB[(Supabase<br/>database functions)]
    B -- "send an email" --> API[Vercel functions<br/>api/*.js]
    API -- "check token, get data" --> DB
    API -- "send email" --> R[Resend]
    R --> M[Recipient / sender inbox]
```

- The browser talks to the database **only through functions** defined in `supabase/schema.sql`. It
  cannot read the `gifts` table directly.
- When a gift is created, the database returns a secret **manage token**. The Share page keeps it in
  the browser tab (sessionStorage) and needs it to ask for the email to the recipient.
- When a gift is unwrapped, the database returns a secret **unwrap token**, valid for 1 hour. The
  recipient's page needs it to email the card details and to tell the sender.
- The server functions take the email addresses and texts from the database, so nobody can use them
  to send their own emails. The only exception is the "email me the details" function: it sends to
  the address the recipient types in, but only with a valid unwrap token and at most 3 times.

### Database functions (`supabase/schema.sql`)

| Function | Called by | What it does |
|----------|-----------|--------------|
| `create_gift` | browser | Checks all fields, saves the gift, returns its id and a manage token |
| `get_gift` | browser | Returns the public information for the gift page (never the card details) |
| `unwrap_gift` | browser | Checks the password, marks the gift opened, returns the card details and an unwrap token |
| `gift_notification` | `api/send-gift-email.js` | Data for the email to the recipient (needs the manage token) |
| `gift_details_for_email` | `api/send-gift-details.js` | Card details for the details email (needs the unwrap token) |
| `gift_opened_notice` | `api/gift-opened.js` | Data for the "gift opened" email to the sender (needs the unwrap token) |
| `purge_gifts` | a daily job (admin only) | Deletes old gifts (see [section 13](#13-deleting-old-gifts-automatically)) |

### Server functions (`api/`)

All accept only `POST` requests with a JSON body (at most 10 KB).

| Address | Body | Sends |
|---------|------|-------|
| `/api/send-gift-email` | `id`, `manageToken`, `timeZone` | The gift link to the recipient, now or at the delivery time |
| `/api/send-gift-details` | `id`, `unwrapToken`, `email`, `name`, `timeZone` | The card details to the given address |
| `/api/gift-opened` | `id`, `unwrapToken`, `timeZone` | "Your gift was opened" to the sender |

The texts and design of the three emails are in `server/templates.js`.
[docs/EMAIL_SETUP.md](docs/EMAIL_SETUP.md#changing-the-emails) explains how to change them safely.

---

## 12. Security

- The `gifts` table has row level security turned on with no rules, and the public roles have no
  rights on it. Every read and write goes through the database functions, which check all rules.
- Passwords are stored as bcrypt hashes. The manage and unwrap tokens are random 256-bit values and
  are stored only as SHA-256 hashes.
- The card details are returned only once, when the gift is unwrapped.
- All text typed by users is escaped before it goes into an email.
- The Resend key is used only by the server functions and never reaches the browser.
- `.env.local` and the other `.env` files with real keys are excluded from Git by `.gitignore`. Only
  `.env.example` is committed.

---

## 13. Deleting old gifts automatically

The database function `purge_gifts()` deletes every gift one day after it was opened, or one day
after it expired. Only the database admin can run it, so it is safe from the public. To run it every
night:

1. In the Supabase dashboard open **Database > Extensions**, search for **pg_cron** and enable it.
2. Open the **SQL Editor** and run:

   ```sql
   select cron.schedule('purge-gifts', '0 3 * * *', 'select public.purge_gifts()');
   ```

   This runs the clean-up every day at 03:00 (UTC). To run it once by hand, run
   `select public.purge_gifts();`. More commands are in
   [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md#deleting-old-gifts-automatically).

---

## 14. Problems and how to fix them

| Problem | Cause and fix |
|---------|---------------|
| `node: command not found` or `npm: command not found` | Node.js is not installed. Install the LTS version from [nodejs.org](https://nodejs.org) and open a new terminal. |
| `npm install` shows an `EBADENGINE` warning, or `npm run dev` fails at start | Node.js is older than 20.19. Install a newer version (`node -v` shows yours). |
| `Port 5173 is already in use` | The app (or another program) is already running. Close the other terminal, or stop it with `Ctrl + C`. |
| "The gift service is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local." | `.env.local` is missing, is in the wrong folder, or a value is empty. It must be in the project's main folder (next to `package.json`). Restart `npm run dev` after changing it. |
| "The gift service cannot be reached. Please check your connection and try again." | The Supabase URL or key is wrong, the Supabase project is paused (free projects pause after a week without use; click **Restore** in the dashboard), or `schema.sql` was not run. Check all three. |
| "Email sending is not configured on the server." | `RESEND_API_KEY` is missing. Add it to `.env.local` (or to Vercel) and restart or redeploy. |
| "The email service could not send the email. Please try again later." | Resend refused the email. Usually `FROM_EMAIL` is on a domain that is not verified, or you use `onboarding@resend.dev` and the recipient is not your own Resend sign-up address. Check the **Logs** page in Resend. |
| The email does not arrive | Look in the spam folder. Check the **Emails** page in Resend for the status. A scheduled email only leaves at the delivery time. |
| The links in the emails point to the wrong address | Set `SITE_URL` to your public website address and redeploy. |
| The online website still uses old settings | After changing environment variables in Vercel, redeploy (**Deployments > Redeploy**). |
| A gift link says "expired" | Links work for 7 days after the gift becomes available. Create a new gift. |
| A gift link says "locked" | The password was entered wrongly 10 times. Create a new gift. |
| The Share page sends me back to the home page | The Share page only works in the browser tab where the gift was created. The gift link itself works anywhere. |
| The email buttons do not work with `npm run preview` | `npm run preview` does not run the server functions. Use `npm run dev`, or deploy to Vercel. |
| Running `schema.sql` shows an error | Make sure you copied the **whole** file. Running it again is safe. |

Each guide in `docs/` ends with its own problems table, with more cases for the database, emails and
Vercel.

### Finding the cause of an error

1. In the browser press `F12` (on macOS `Cmd + Option + I`) and open the **Console** tab for errors.
2. Open the **Network** tab, click the failed request (to `/api/...` or to `supabase.co`) and read
   the **Response**. It contains a short error code such as `limit_reached` or
   `email_not_configured`.
3. On your computer, the terminal running `npm run dev` shows the messages of the server functions.
   Online, open the **Logs** tab of your project in Vercel.
4. For emails, open the **Logs** and **Emails** pages in the Resend dashboard.
