# Phase 1 · Supabase backend setup (free, ~10 minute)

## 1. Supabase project banao
1. **supabase.com** → **Start your project** → GitHub ya email se sign in.
2. **New project**:
   - Name: `gowheels`
   - Database password: koi strong password (kahin note kar lo)
   - Region: **South Asia (Mumbai)**
3. **Create new project** → 1–2 minute wait.

## 2. Database tables banao
1. Left menu → **SQL Editor** → **New query**.
2. Is project ki file `supabase/schema.sql` VS Code me kholo → sab select (Ctrl+A) → copy → SQL Editor me paste.
3. **Run** dabao → neeche "Success" aana chahiye.
4. Left menu → **Table Editor** → `hubs`, `vehicles`, `bookings`, `listings`, `profiles`, `saved` tables dikhengi (vehicles me 10 gaadiyan).

## 3. Email confirmation band karo (testing ke liye)
**Authentication → Sign In / Providers → Email** → **Confirm email** ko **OFF** → **Save**.
(Isse sign up ke turant baad login ho jaayega. Free plan me confirmation email sirf ~2/hour jaate hain.)

## 4. Keys app me daalo
1. Project page pe upar **Connect** button (ya **Project Settings → API Keys**).
2. Copy karo:
   - **Project URL** — `https://xxxx.supabase.co`
   - **anon / publishable key** — lambi key (`eyJ...` ya `sb_publishable_...`)
   - ⚠️ `service_role` / secret key **kabhi app me mat daalna**.
3. VS Code me `.env.example` file ko copy karke naam `.env` rakho, aur values paste karo:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

## 5. App chalao
```
npx expo start -c
```
(`-c` zaroori hai — isse app nayi keys padhta hai.)

App me **Sign up** karo → profile bharo → gaadi book karo.
Supabase → **Table Editor → bookings** me aapki booking dikhegi. ✅

## 6. Phase 2 · Photo & document upload (storage.sql)
1. **SQL Editor → New query** → `supabase/storage.sql` ka poora text paste → **Run** → "Success".
   - ⚠️ `schema.sql` dobara **mat** chalana — usse saara data delete ho jaata hai.
2. Check: left menu **Storage** me 2 buckets dikhengi:
   - `vehicle-photos` (public) — gaadi ki photos
   - `documents` (private) — licence, ID, RC, insurance, PUC
3. App me: **Profile → My documents → Upload**, aur **Host → Add** me photos ab camera/gallery se jaati hain.

**Documents kaise dekhein (admin):** Storage → `documents` → user-id wala folder → file pe click.
Listing ke `docs` column me file ka path likha hota hai.

## Admin ka kaam (jab tak Admin panel nahi banta)
- **Host listing approve karna:** Table Editor → `listings` → `status` cell pe double-click → `review` ko `live` karo → Save.
  Gaadi apne aap `vehicles` me aa jaayegi aur search me dikhne lagegi.
- **Reject karna:** `status` = `rejected`.
- **Booking complete karna:** `bookings` → `status` = `completed` (tab customer rate kar paayega).
- **Nayi gaadi / hub add karna:** `vehicles` / `hubs` table → **Insert row**.

## Dhyan rakhein
- Free project **7 din** koi use na kare toh pause ho jaata hai — dashboard se **Restore** kar do.
- `.env` file kisi ko share mat karo / GitHub pe mat daalo (already .gitignore me hai).
- `.env` nahi hai toh app **demo mode** me chalta hai (sample data, kuch save nahi hota).
