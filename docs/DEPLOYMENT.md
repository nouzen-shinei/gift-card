# Putting ReGift online with Vercel

[Vercel](https://vercel.com) hosts the website and the three server functions in `api/`. The free
"Hobby" plan is enough. This guide has more detail than the README and includes checks to run after
each deployment.

Before you start, make sure the app works on your computer (`npm run dev`) and that your Supabase
database is set up ([SUPABASE_SETUP.md](SUPABASE_SETUP.md)).

---

## Step 1: Put the code on GitHub

If the code is not on GitHub yet:

```bash
git add .
git commit -m "First version"
git push
```

Check on github.com that `.env.local` is **not** in the repository. `.gitignore` keeps it out, but it
is worth a look.

---

## Step 2: Import the project into Vercel

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New...** and then **Project**.
3. Find the repository in the list and click **Import**. (If it is missing, click **Adjust GitHub App
   Permissions** and give Vercel access to it.)
4. Vercel detects **Vite** by itself. Keep these defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`

---

## Step 3: Add the environment variables

On the same import page open **Environment Variables** (or later: project **Settings >
Environment Variables**). Add each name with its value:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | your Supabase publishable key (or legacy anon key) |
| `RESEND_API_KEY` | your Resend API key |
| `FROM_EMAIL` | sender address on your verified domain (or `onboarding@resend.dev` for tests) |
| `FROM_NAME` | `ReGift` |
| `REPLY_TO_EMAIL` | optional |
| `SITE_URL` | your website address, for example `https://regift.vercel.app` |

Tips:

- Select **all environments** (Production, Preview and Development) for each variable, unless you
  want different values for preview deployments.
- You can paste the whole content of your `.env.local` into the first name field; Vercel splits it
  into separate variables. Then change `SITE_URL` to the online address.
- Names are case-sensitive. `VITE_SUPABASE_URL` and `vite_supabase_url` are different.

Click **Deploy**. After about a minute Vercel shows the address of the website.

---

## Step 4: Set `SITE_URL` to the real address

If you did not know the address before the first deployment:

1. Copy the address Vercel shows (for example `https://my-regift.vercel.app`).
2. Open **Settings > Environment Variables**, set `SITE_URL` to it.
3. Redeploy (see below).

---

## Redeploying

Every push to the `main` branch deploys automatically. You need a manual redeploy after you change
an environment variable, because the `VITE_...` values are built into the website.

1. Open the **Deployments** tab.
2. Click the **⋯** menu of the newest deployment and choose **Redeploy**.
3. Leave **Use existing Build Cache** unchecked, so the new values are used.

Or from the terminal: `npm run deploy` (see below).

---

## Deploying from the terminal (optional)

```bash
npm install -g vercel      # once
vercel login               # once
vercel link                # once per folder: connect it to your Vercel project
npm run deploy             # builds and publishes to production ("vercel --prod")
```

Run `npm run build` first if you want to catch errors before uploading.

Other useful commands:

```bash
vercel env ls                         # list the environment variables
vercel env add SITE_URL production    # add a variable (asks for the value)
vercel logs <deployment-address>      # show the logs of a deployment
```

---

## Using your own domain (optional)

1. In the project open **Settings > Domains** and add your domain, for example `regift.mydomain.com`.
2. Add the DNS record Vercel shows at your domain provider and wait until Vercel shows it as valid.
3. Change `SITE_URL` to the new address and redeploy, so the email links use it.

---

## Checks after each deployment

Replace `https://your-site.vercel.app` with your address.

| Check | Expected result |
|-------|-----------------|
| Open `https://your-site.vercel.app` | The home page with **Create Your Gift** |
| Open `https://your-site.vercel.app/gift/test` directly, then reload the page | The ReGift "Gift Not Found" page, **not** a Vercel 404 page. This shows the page routing in `vercel.json` works. ("Something Went Wrong" means the routing works but the database cannot be reached.) |
| Open `https://your-site.vercel.app/api/send-gift-email` in the browser | `{"error":"method_not_allowed"}`. The functions only accept POST, so this means the function is deployed. A Vercel 404 page means the `api/` folder was not deployed. |
| Create a gift | You reach the Share page. An error here usually means a wrong Supabase setting. |
| Click **Send via Email** with your own address | **Email Sent**, and the email arrives with a link to your site |
| Open the gift link in a private window and unwrap it | The animation and the card details, and a "gift opened" email to the sender |

For a complete test, follow [TESTING.md](TESTING.md).

---

## Finding errors

- **Browser:** press `F12` (or `Cmd + Option + I` on macOS). The **Console** tab shows errors, and
  the **Network** tab shows each request. Click a failed request to `/api/...` or to
  `supabase.co` and look at **Response**.
- **Vercel:** open the project and the **Logs** tab. Filter by `/api/` to see the server functions.
  The functions log short messages such as `Resend answered 403: ...` or
  `Database function gift_notification answered 404`. They never log keys, tokens or gift details.
- **Resend:** the **Logs** and **Emails** pages show every request and email.

---

## What `vercel.json` does

- **Routing:** every address except `/api/...` loads the app (`index.html`), so `/create`, `/share`
  and `/gift/<id>` work when opened directly or reloaded.
- **Security headers:** stop other sites from showing ReGift in a frame, stop the browser from
  guessing file types, send no referrer, and turn off the camera, microphone and location.
- **Content Security Policy:** the browser may only load code from the site itself and only connect
  to the site and to `https://*.supabase.co`. If you use a custom domain for Supabase, add it to
  `connect-src`, or the app cannot reach the database.
- **Caching:** files in `/assets/` have unique names and are cached for a year.

---

## Problems

| Problem | What to do |
|---------|------------|
| The build fails on Vercel | Open the deployment and read the **Build Logs**. Run `npm run build` on your computer to see the same error. |
| The site works on your computer but not online | The environment variables are missing or wrong in Vercel. Check them and redeploy without the build cache. |
| The site still uses old settings | You changed variables but did not redeploy. |
| `/gift/<id>` shows a Vercel 404 after reload | `vercel.json` is missing from the repository. |
| `/api/...` shows a Vercel 404 | The `api/` folder or the `server/` folder is missing from the repository. |
| Emails link to a `...vercel.app` preview address | Set `SITE_URL` for the environment you use and redeploy. |
| "The gift service cannot be reached" only online | Check that `VITE_SUPABASE_URL` in Vercel ends with `.supabase.co`. A custom Supabase domain must be added to `connect-src` in `vercel.json`. |
