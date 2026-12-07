# GoWheels — Car & Bike Rental (Customer App)

Expo (React Native) app + Supabase backend.

- **Backend setup:** `SUPABASE-SETUP.md` dekho (free, ~10 min).
- **Payments (Razorpay):** `PAYMENTS-SETUP.md` dekho.
- **Admin panel (website):** `ADMIN-SETUP.md` dekho — `cd admin` → `npm install` → `npm run dev`.
- `.env` file na ho toh app **demo mode** me sample data ke saath chalta hai.

## Phone pe chalane ke liye
1. Node.js LTS install karo: https://nodejs.org
2. Is folder me terminal kholo:
   npm install
   npx expo start -c
3. Phone pe **Expo Go** app (Play Store / App Store) install karo aur terminal ka QR scan karo.
   (Phone aur laptop same Wi‑Fi pe hone chahiye.)

Browser me dekhne ke liye: `npx expo start --web`

## Folder structure
- src/app/ — saari screens (file = route)
- src/components/ui.tsx — buttons, cards, inputs etc.
- src/theme/ — colors, gradients, Poppins font
- src/store/AppStore.tsx — app state (bookings, listings, docs…)
- src/data/mock.ts — demo data + coupons
- src/lib/supabase.ts — Supabase connection
- supabase/schema.sql — database tables, security rules, starter data (sirf pehli baar)
- supabase/storage.sql — photo/document storage (Phase 2)
- supabase/admin.sql — admin helpers + khud ko admin banana (Phase 3)
- supabase/payments.sql + supabase/functions/ — Razorpay payments (Phase 4)
- admin/ — admin panel website (Vite + React)
