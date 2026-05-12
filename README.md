# 🚗 Garage Log

Your digital vehicle service book — built with React + Supabase.

---

## What's included

- ✅ User accounts (register / sign in / sign out)
- ✅ Each user's data is 100% private (Row Level Security)
- ✅ Add multiple vehicles per account
- ✅ Log service history: oil changes, NCT, repairs, tyres, brakes, fluids
- ✅ Track mileage, cost, garage, next service due
- ✅ Stats dashboard per vehicle
- ✅ Edit profile, change password
- ✅ Deploy to Vercel (free) in minutes

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 |
| Backend / Auth / DB | Supabase (PostgreSQL) |
| Hosting | Vercel (free tier) |
| Styling | CSS Modules |

---

## ⚡ Setup Guide (30 minutes start to finish)

### Step 1 — Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and click **Start your project**
2. Sign up (free) and click **New project**
3. Name it `garage-log`, choose a strong database password, pick a region close to Ireland (e.g. `eu-west-1`)
4. Wait ~2 minutes for the project to spin up

### Step 2 — Set up the database

1. In your Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase_schema.sql` from this project
4. Copy the entire contents and paste into the SQL Editor
5. Click **Run** (▶️)
6. You should see "Success. No rows returned" — this is correct

### Step 3 — Get your API keys

1. In Supabase, go to **Project Settings** → **API**
2. Copy the **Project URL** (looks like `https://xxxx.supabase.co`)
3. Copy the **anon public** key (long string starting with `eyJ...`)

### Step 4 — Configure the app

1. In the project folder, copy `.env.example` to a new file called `.env.local`:
   ```
   cp .env.example .env.local
   ```
2. Open `.env.local` and fill in your values:
   ```
   REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### Step 5 — Run locally

```bash
# Install dependencies
npm install

# Start development server
npm start
```

Open [http://localhost:3000](http://localhost:3000) — you should see the sign-in screen.

Create an account, add a vehicle, log a service. Everything saves to Supabase. ✅

---

## 🚀 Deploy to Vercel (share with friends)

### Option A — Vercel CLI (fastest)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts, then add environment variables:
vercel env add REACT_APP_SUPABASE_URL
vercel env add REACT_APP_SUPABASE_ANON_KEY

# Redeploy with env vars
vercel --prod
```

### Option B — GitHub + Vercel dashboard (recommended for ongoing use)

1. Push this project to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/garage-log.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your GitHub repository
4. In the **Environment Variables** section, add:
   - `REACT_APP_SUPABASE_URL` → your Supabase URL
   - `REACT_APP_SUPABASE_ANON_KEY` → your anon key
5. Click **Deploy**

Vercel gives you a free URL like `garage-log-xyz.vercel.app` — share this with friends!

Any time you push to GitHub, Vercel automatically redeploys. 🎉

---

## 🔒 Security

- All passwords are handled by **Supabase Auth** (bcrypt hashed, never stored in plain text)
- **Row Level Security (RLS)** is enabled on all tables — each user can only read/write their own data, enforced at the database level
- Your Supabase `anon` key is safe to expose in the frontend — it cannot bypass RLS

---

## 📱 Phase 2 — Mobile App (React Native)

Once the web app is working and you're happy with it, the next step is React Native with Expo.

**Why React Native + Expo:**
- One codebase → iOS App Store + Google Play
- Expo handles builds, no Mac required for development
- Same Supabase backend — no backend changes needed
- Expo Go app lets friends test on their phone instantly (no app store needed during development)

**To start Phase 2, the steps will be:**
1. `npx create-expo-app garage-log-mobile`
2. Install `@supabase/supabase-js` + `expo-secure-store` (for auth tokens)
3. Move the auth hooks and API calls across (they're identical)
4. Rebuild the UI using React Native components (View, Text, ScrollView, etc.)
5. Use Expo EAS Build to generate App Store / Play Store builds

---

## 📁 Project Structure

```
garage-log/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── LogModal.jsx        # Add/edit service log entry
│   │   ├── VehicleModal.jsx    # Add/edit vehicle
│   │   ├── ProfileTab.jsx      # Account & profile management
│   │   ├── ProtectedRoute.jsx  # Auth guard
│   │   └── Toast.jsx           # Notification toasts
│   ├── hooks/
│   │   ├── useAuth.js          # Auth context (sign in/up/out, profile)
│   │   ├── useVehicles.js      # Vehicle CRUD
│   │   └── useLogs.js          # Service log CRUD
│   ├── lib/
│   │   └── supabase.js         # Supabase client
│   ├── pages/
│   │   ├── Auth.jsx            # Login / Register page
│   │   ├── Auth.module.css
│   │   ├── App.jsx             # Main app (garage view)
│   │   └── App.module.css
│   ├── styles/
│   │   └── global.css          # Global styles, design tokens
│   └── index.js                # App entry point
├── .env.example                # Environment variable template
├── .gitignore
├── package.json
├── supabase_schema.sql         # Run this in Supabase SQL Editor
├── vercel.json                 # Vercel routing config
└── README.md
```

---

## 🛠 Adding features later

The codebase is structured to make extensions easy:

- **Add a new field to vehicles** → update `supabase_schema.sql` (ALTER TABLE), add the field to `VehicleModal.jsx`
- **New log category** → add to the `CATEGORIES` array in `LogModal.jsx` and the `CAT_COLORS` object in `App.jsx`
- **Email reminders** → use Supabase Edge Functions + pg_cron to send reminder emails when services are due
- **Photo uploads** → Supabase Storage + add `photo_url` column to `service_logs`
- **Sharing vehicle history** → add a `shared` boolean to vehicles, create a public read policy

---

## Support

Built with ❤️  using React + Supabase.
