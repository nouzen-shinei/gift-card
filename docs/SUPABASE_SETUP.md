# Database setup with Supabase

ReGift stores the gifts in a [Supabase](https://supabase.com) database (PostgreSQL). Everything the
database needs is in one file: `supabase/schema.sql`. This guide walks through the setup in more
detail than the README and shows how to check that it worked.

---

## Step 1: Create the project

1. Go to [supabase.com](https://supabase.com) and click **Start your project**. Sign up with GitHub,
   Google or email. The free plan is enough.
2. Click **New project** and fill in:
   - **Name:** anything, for example `regift`
   - **Database password:** click **Generate a password** and save it in a password manager. ReGift
     itself does not need it, but you need it for some Supabase tasks later.
   - **Region:** the one closest to your users
3. Click **Create new project** and wait 1 to 2 minutes until the project is ready.

---

## Step 2: Create the table and functions

1. In the left menu open **SQL Editor** and click **New query** (or the **+** button).
2. Open `supabase/schema.sql` from this project, select everything (`Ctrl + A` / `Cmd + A`), copy it,
   and paste it into the editor.
3. Click **Run** (or press `Ctrl + Enter` / `Cmd + Enter`).
4. You should see **Success. No rows returned**.

The script creates:

- the `gifts` table, with row level security turned on and no public access,
- a `private` schema with helper functions that the public cannot call,
- the public functions the app calls: `create_gift`, `get_gift`, `unwrap_gift`, `gift_notification`,
  `gift_details_for_email` and `gift_opened_notice`,
- `purge_gifts`, which only the admin can run,
- the `pgcrypto` extension (for password hashes and random tokens), in the `extensions` schema.

You can run the script again at any time, for example after you change it. It updates what exists and
does not delete any gifts.

---

## Step 3: Check that it worked

Run this in the SQL Editor:

```sql
select routine_name
from information_schema.routines
where routine_schema = 'public'
order by routine_name;
```

You should see these 7 names: `create_gift`, `get_gift`, `gift_details_for_email`,
`gift_notification`, `gift_opened_notice`, `purge_gifts`, `unwrap_gift`.

Then try one function:

```sql
select public.get_gift('00000000-0000-4000-8000-000000000000');
```

The answer should be `{"error": "not_found"}`. That means the function works; there is just no gift
with this id.

---

## Step 4: Copy the URL and the key

1. Click **Connect** at the top of the project page, or open **Project Settings** (gear icon) and
   then **API Keys**.
2. Copy the **Project URL**, for example `https://abcdefghijklmnop.supabase.co`.
3. Copy the **publishable key** (starts with `sb_publishable_`). If your project only shows legacy
   keys, copy the **anon** key (a long text starting with `eyJ`). Both work with ReGift.
4. Put both into `.env.local`:

   ```bash
   VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_your_key
   ```

> ⚠️ Do **not** use the **secret** key (`sb_secret_...`) or the **service_role** key. They skip all
> security rules. ReGift never needs them.

The publishable key is meant to be public: it ends up in the website code. That is safe here because
the database only lets it call the ReGift functions above, which check every rule themselves.

### Optional: test the key from the terminal

```bash
curl -X POST "https://abcdefghijklmnop.supabase.co/rest/v1/rpc/get_gift" \
  -H "apikey: sb_publishable_your_key" \
  -H "Content-Type: application/json" \
  -d '{"p_id": "00000000-0000-4000-8000-000000000000"}'
```

The answer should be `{"error":"not_found"}`. With a legacy anon key, also add
`-H "Authorization: Bearer <your anon key>"`.

---

## Looking at the gifts

Open **Table Editor** and click the `gifts` table. You see every gift with its columns. Some columns
that help when testing:

| Column | Meaning |
|--------|---------|
| `opened_at` | When the gift was unwrapped (empty = not yet) |
| `failed_attempts` | Wrong passwords so far (10 = locked) |
| `scheduled_for` | Delivery time (empty = can be opened right away) |
| `expires_at` | When the link stops working (7 days after it becomes available) |
| `notifications_sent` | How many gift-link emails were sent (up to 3) |
| `detail_emails_sent` | How many card-details emails were sent (up to 3) |
| `opened_notice_sent` | Whether the "gift opened" email went to the sender |

Passwords and tokens are stored only as hashes, so you cannot read them here.

The table contains real gift card numbers and codes once people use the app. Only share access to the
Supabase project with people you trust.

---

## Deleting old gifts automatically

`purge_gifts()` deletes every gift one day after it was opened, or one day after it expired. To run it
every night:

1. Open **Database > Extensions**, search for **pg_cron** and turn it on.
2. In the SQL Editor run:

   ```sql
   select cron.schedule('purge-gifts', '0 3 * * *', 'select public.purge_gifts()');
   ```

   This runs every day at 03:00 UTC.

Useful extra commands:

```sql
-- run the clean-up once now (returns the number of deleted gifts)
select public.purge_gifts();

-- see the scheduled job
select * from cron.job;

-- stop the scheduled job
select cron.unschedule('purge-gifts');
```

### Deleting all test gifts

> ⚠️ This deletes **every** gift and cannot be undone. Only use it on a test project.

```sql
delete from public.gifts;
```

---

## Free plan notes

- A free Supabase project is **paused after about a week without use**. The app then shows "The gift
  service cannot be reached". Open the project in the dashboard and click **Restore project**. It
  takes a few minutes, and the data is kept.
- If a project is deleted, its URL stops working. Create a new project, run `schema.sql` again and
  update `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` everywhere (in `.env.local` and in Vercel),
  then redeploy.

---

## Problems

| Problem | What to do |
|---------|------------|
| The SQL Editor shows an error when running `schema.sql` | Make sure you pasted the **whole** file, from the first line to the last, into an empty query. |
| "The gift service is not configured..." in the app | `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` is empty or missing in `.env.local`. Restart `npm run dev` after fixing it. |
| "The gift service cannot be reached..." | Check the URL (no spaces, starts with `https://`, ends with `.supabase.co`), check the key, check that the project is not paused, and check that `schema.sql` was run. |
| The curl test answers `404` or "Could not find the function" | `schema.sql` was not run in this project, or was run in another project. |
| The curl test answers `401` | The key is wrong, or it is a secret key. Use the publishable or anon key. |
| You changed `schema.sql` but the app still behaves the old way | Run the whole file again in the SQL Editor. |
