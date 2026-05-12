# Garage Log — Setup & Deployment Guide

Everything you need to go from the zip file to a live app on your phone.

---

## PART 1 — Run it on your laptop first

### Prerequisites (install these once)
- **Node.js** — download from nodejs.org (get the LTS version)
- **Git** — download from git-scm.com
- A free account on **Supabase** (supabase.com)
- A free account on **Vercel** (vercel.com)
- A free account on **GitHub** (github.com)

---

### Step 1 — Set up Supabase (your database + auth)

1. Go to **supabase.com** → Sign up free → click **New project**
2. Name: `garage-log` | Region: **Europe West** | Set a DB password
3. Wait ~2 minutes for it to spin up
4. In the left sidebar, click **SQL Editor** → **New query**
5. Open `supabase_schema.sql` from the project, copy everything, paste it in, click **Run**
6. You'll see "Success. No rows returned" — that's correct ✓
7. Go to **Project Settings → API**
8. Copy your **Project URL** and **anon public** key — you'll need these next

---

### Step 2 — Configure the project

1. Unzip `garage-log-v2.zip` somewhere on your laptop
2. Open a terminal (or Command Prompt) in that folder
3. Copy the env file:
   ```
   cp .env.example .env.local
   ```
4. Open `.env.local` in any text editor and fill in:
   ```
   REACT_APP_SUPABASE_URL=https://xxxx.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=eyJxxx...
   ```

---

### Step 3 — Run locally

```bash
npm install
npm start
```

This opens **http://localhost:3000** in your browser.
Create an account, add a vehicle, log a service — it all saves to Supabase. ✓

---

## PART 2 — Get it live (share with friends)

### Step 4 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
```

Go to **github.com** → click **+** → **New repository** → name it `garage-log` → Create

Then back in terminal:
```bash
git remote add origin https://github.com/YOUR_USERNAME/garage-log.git
git branch -M main
git push -u origin main
```

---

### Step 5 — Deploy to Vercel (free hosting, live URL)

1. Go to **vercel.com** → Log in with GitHub
2. Click **Add New Project** → Import your `garage-log` repo
3. In the **Environment Variables** section, add both:
   - `REACT_APP_SUPABASE_URL` → your Supabase URL
   - `REACT_APP_SUPABASE_ANON_KEY` → your anon key
4. Click **Deploy**

In ~2 minutes you get a live URL like **garage-log-ray.vercel.app**

Send that link to anyone — they can register an account and use it immediately.
Every time you push changes to GitHub, Vercel redeploys automatically.

---

## PART 3 — Get it on your phone right now (no App Store needed)

### Option A — Add to Home Screen (works TODAY, zero cost)

This makes the web app feel and behave exactly like a native app on your phone.

**On iPhone (Safari):**
1. Open your Vercel URL in Safari
2. Tap the **Share** button (box with arrow pointing up)
3. Scroll down and tap **Add to Home Screen**
4. Name it "Garage Log" → tap **Add**

It now appears on your home screen with a full-screen experience — no browser bar, just the app. This is called a Progressive Web App (PWA). ✓

**On Android (Chrome):**
1. Open the URL in Chrome
2. Tap the **three dots menu** (top right)
3. Tap **Add to Home Screen**
4. Tap **Add**

---

### Option B — Make it a proper PWA (slightly better experience)

To make the app installable with an icon and work offline, add these two files to your project:

**`public/manifest.json`**
```json
{
  "short_name": "Garage Log",
  "name": "Garage Log — Service Book",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "start_url": "/app",
  "display": "standalone",
  "theme_color": "#0c0c0c",
  "background_color": "#0c0c0c"
}
```

Add this line to `public/index.html` inside `<head>`:
```html
<link rel="manifest" href="/manifest.json" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black" />
```

Then create a simple icon (512×512 PNG) and save it as `public/icon-512.png` and `public/icon-192.png`.

---

## PART 4 — App Store (when you're ready)

To get into the **Apple App Store** or **Google Play**, you'll need to convert this into a React Native app using **Expo**. That's Phase 2. Here's what it involves:

| Step | What |
|------|------|
| 1 | Install Expo: `npm install -g expo-cli` |
| 2 | Create new project: `npx create-expo-app garage-log-mobile` |
| 3 | Copy over the auth hooks + Supabase logic (identical, no changes) |
| 4 | Rebuild UI using React Native components |
| 5 | Use **Expo EAS Build** to generate App Store / Play Store builds |
| 6 | Apple Developer account ($99/year) for iOS |
| 7 | Google Play Console ($25 one-time) for Android |

You can test the Expo app on your phone immediately using the **Expo Go** app — no developer account needed during development.

**When you're ready for Phase 2, just ask and we'll build it out.**

---

## Quick Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm install` fails | Make sure Node.js is installed. Run `node --version` to check. |
| "Missing Supabase env variables" error | Check `.env.local` exists and both values are filled in |
| Can register but data doesn't save | Make sure you ran the full `supabase_schema.sql` in Supabase SQL Editor |
| Vercel deploy fails | Check that both env variables are set in Vercel project settings |
| Can't log in after registering | Supabase may require email confirmation — disable this in Supabase Auth settings: Authentication → Providers → Email → disable "Confirm email" |

### Disable email confirmation (recommended for now)
In Supabase: **Authentication → Providers → Email → turn off "Confirm email"**
This lets people register and log straight in without needing to click a confirmation email.

---

*Built with React + Supabase. Hosted on Vercel.*
