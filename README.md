# Nohor · নহর — Setup Guide

Follow these in order. Nothing here needs coding — it's copying, pasting, and clicking.
Total time: about 30 minutes.

---

## Step 1 — Build your database (5 min)

1. Go to your Supabase project: **supabase.com** → sign in → click your `nohor-store` project
2. In the left sidebar, click **SQL Editor**
3. Click **New query**
4. Open the file `supabase-setup.sql` from this project, **select all the text, copy it**
5. Paste it into the SQL Editor box
6. Click **Run** (bottom right)

You should see **"Success. No rows returned"**. That's correct — it means your `products` table, `orders` table, security rules, and photo storage are all created.

**Check it worked:** click **Table Editor** in the sidebar. You should see `products` and `orders` listed.

---

## Step 2 — Create your owner login (3 min)

This is the email and password you'll use to sign into your admin page.

1. In Supabase sidebar, click **Authentication** → **Users**
2. Click **Add user** → **Create new user**
3. Enter:
   - **Email:** your real email
   - **Password:** pick a strong one — **write it down**
   - Turn **ON** the toggle for **Auto Confirm User** (important — otherwise you can't log in)
4. Click **Create user**

This is now the only account that can add sarees or see orders.

---

## Step 3 — Put your code on GitHub (10 min)

1. Go to **github.com** and sign in
2. Click the **+** at top right → **New repository**
3. Name it `nohor-store`, leave it **Private**, click **Create repository**
4. On the next page, look for **"uploading an existing file"** — click that link
5. Drag **all the files and folders** from this project into the upload box
   - Include: `app`, `lib`, `package.json`, `next.config.js`, `supabase-setup.sql`, `.gitignore`, `README.md`
   - **Do NOT upload `.env.local`** — it has your keys and shouldn't be public
6. Click **Commit changes**

---

## Step 4 — Put it live on Vercel (7 min)

1. Go to **vercel.com** → sign in with GitHub
2. Click **Add New** → **Project**
3. Find `nohor-store` in the list → click **Import**
4. Before clicking Deploy, expand **Environment Variables** and add these two:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://ggbtxnlswkyfhivldphp.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_5wcpnQ2KV8KEPU5WhniNxg_ga1xBN45` |

   (Type the name in the left box, paste the value in the right box, click **Add**. Do this for both.)

5. Click **Deploy**

Wait about 2 minutes. When it finishes you'll get a link like `nohor-store.vercel.app`.

**That's your live shop.** Anyone can visit it.

---

## Step 5 — Add your WhatsApp number (3 min)

Right now the site has a placeholder number. To fix it:

1. Go to your GitHub repo → open `app/page.js`
2. Click the **pencil icon** (Edit)
3. Near the top, find this line:
   ```js
   const WHATSAPP = "8801000000000";
   ```
4. Replace with your real number — **country code, no `+`, no spaces**
   Example: if your number is `01712-345678`, write `"8801712345678"`
5. Also update `INSTAGRAM` if needed
6. Scroll down, click **Commit changes**

Vercel automatically rebuilds. In ~1 minute your live site has the right number.

---

## How you use it day to day

### Adding a saree
1. Go to `your-site.vercel.app/admin`
2. Sign in with the email and password from Step 2
3. Click **Add saree**
4. Tap the upload box → pick photos straight from your phone gallery
5. Fill in name, price, category, condition
6. Click **Add listing** — it's live on your shop instantly

### When someone orders
Two things happen at once:
- **WhatsApp opens on the customer's phone** with the full order pre-filled — they hit send, it lands in your WhatsApp
- **The order is saved to your database** — so even if the WhatsApp message gets lost, you have a permanent record

To see all orders: `/admin` → **Orders** tab. You get order number, name, phone (tap to call), address, items, total. Mark each one **done** or **cancelled** as you process it.

### Marking something sold
`/admin` → **Listings** → click the green **Available** button. It turns red and says **Sold**. The item stays visible on your shop with a "Sold" tag, but nobody can add it to their bag.

---

## Costs

Everything above is free at your scale:
- **Supabase free tier:** 500MB database, 1GB photo storage (roughly 1,000+ saree photos)
- **Vercel free tier:** plenty for a small shop
- **GitHub:** free

You'd only need to pay if you get very large. If you later want a custom domain like `nohor.com.bd`, that's about $10–15/year from a registrar, and Vercel connects it for free.

---

## Troubleshooting

**"Couldn't load the shop"** — Environment variables in Vercel are wrong or missing. Vercel → your project → Settings → Environment Variables. Check both are there and spelled exactly right, then Deployments → click ⋯ → Redeploy.

**Can't sign in to /admin** — You probably didn't turn on "Auto Confirm User" in Step 2. Delete the user in Supabase and create it again with that toggle ON.

**Photo upload fails** — Re-run `supabase-setup.sql` in the SQL Editor. The storage bucket section may not have run.

**Site shows old version after editing** — Vercel takes ~1 minute to rebuild. Check Vercel → Deployments to see progress.
