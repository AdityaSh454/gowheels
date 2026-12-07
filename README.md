<p align="center">
  <img src="assets/icon.png" width="88" alt="GoWheels logo" />
</p>

<h1 align="center">GoWheels</h1>

<p align="center">
  <b>Self-drive car & bike rentals — book from a hub near you, or list your own vehicle and earn.</b><br/>
  A full-stack mobile product: customer app, host marketplace, admin panel and online payments.
</p>

<p align="center">
  <img alt="Expo" src="https://img.shields.io/badge/Expo-SDK%2057-000020?logo=expo&logoColor=white" />
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.86-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20Storage-3ECF8E?logo=supabase&logoColor=white" />
  <img alt="Razorpay" src="https://img.shields.io/badge/Payments-Razorpay-0C2451?logo=razorpay&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Admin-Vite%20%2B%20React-646CFF?logo=vite&logoColor=white" />
</p>

---

## Screenshots

**Customer app** — onboarding, login, home search, hub results, vehicle details

![Customer app screens](docs/screenshots/customer-app.png)

**Checkout, trips & hosting** — review & pay, my trips, host listings, profile, document upload, listing photos

![Checkout, trips and hosting screens](docs/screenshots/trips-and-hosting.png)

---

## What it does

### For riders
- **Search & book** cars or bikes by pickup hub and date/time, with filters (type, fuel, transmission, seats).
- **Vehicle details** — specs, host info, deposit, extra-km charges, hourly price, cancellation policy.
- **Checkout** with coupon codes, GST and refundable deposit, then **online payment via Razorpay**.
- **Trips** — upcoming/past bookings, pickup pass, extend trip, cancel, invoice, rate the trip.
- **Documents** — upload driving licence and ID once; reused for every booking.
- Saved vehicles, offers, notifications, profile and settings.

### For hosts (vehicle owners)
- **List a vehicle** in 3 steps — details → photos (camera or gallery) → pricing.
- Listings go to **admin review** before customers can see them.
- Track listing status (Under review / Live / Rejected with a note), earnings and payout details.

### For admins (web panel)
- **Dashboard** with bookings, revenue and fleet stats.
- **Bookings** — view, update status, cancel with **automatic Razorpay refund**.
- **Listings** — approve or reject host vehicles with a reason.
- **Customers** — view profiles, booking history and uploaded licence/ID documents.
- **Fleet & hubs** — manage vehicles, photos and pickup locations.

---

## Architecture

```mermaid
flowchart LR
  A["Customer app<br/>(Expo / React Native)"] -->|"Auth, data, uploads"| S[("Supabase<br/>Postgres + RLS")]
  W["Admin panel<br/>(Vite + React)"] -->|"Admin-only policies"| S
  A -->|"create-order / verify-payment"| F["Supabase Edge Functions<br/>(Deno)"]
  W -->|"refund-payment"| F
  F -->|"Orders, signature check, refunds"| R["Razorpay API"]
  F --> S
  S --- ST[("Storage<br/>vehicle-photos (public)<br/>documents (private)")]
```

### Engineering highlights
- **Row Level Security everywhere** — users can only read/write their own bookings, documents and listings; admin access is enforced in the database, not just the UI.
- **No double bookings** — a Postgres `EXCLUDE` constraint (btree_gist) rejects overlapping bookings for the same vehicle at the database level.
- **Server-side pricing** — `quote_trip()` recalculates rent, coupons, GST (18%) and deposit on the server, so the price can't be tampered with from the client.
- **Secure payment flow** — Razorpay orders are created server-side and every payment is verified with an **HMAC-SHA256 signature** before a booking is confirmed. Secret keys live only in Edge Function secrets, never in the app.
- **Database triggers** keep data consistent: approved listings sync into the fleet, completed trips update host earnings (80% share) and trip counts, and protected fields can't be edited by regular users.
- **Private document storage** — ID documents are served through short-lived signed URLs.
- **Custom design system** — Poppins typography, a tokenised colour palette, reusable buttons/cards/sheets and an SVG logo component, designed in Figma first.
- **Demo mode** — without backend keys, the app runs on built-in sample data so anyone can try it instantly.

---

## Tech stack

| Layer | Tools |
|---|---|
| Mobile app | Expo SDK 57, React Native, TypeScript, expo-router (file-based routing), react-native-svg, expo-image-picker, react-native-webview |
| Backend | Supabase — Postgres, Auth (email + password), Storage, Row Level Security, triggers, SQL functions |
| Payments | Razorpay (Orders, Checkout, signature verification, refunds) via Supabase Edge Functions (Deno) |
| Admin panel | Vite, React 19, TypeScript |
| Design | Figma |

---

## Project structure

```
gowheels/
├── src/
│   ├── app/              # Screens (expo-router: file = route)
│   │   ├── (tabs)/       # Home, Trips, Host, Profile
│   │   ├── host/         # List-a-vehicle flow, earnings, payouts
│   │   └── sheet/        # Bottom sheets: dates, filters, location…
│   ├── components/       # UI kit, logo, vehicle cards
│   ├── store/            # App state + Supabase calls
│   ├── lib/              # Supabase client, uploads, payments
│   └── theme/            # Colours, typography, spacing
├── supabase/
│   ├── schema.sql        # Tables, RLS policies, seed data
│   ├── storage.sql       # Buckets + storage policies
│   ├── admin.sql         # Admin roles, review + earnings triggers
│   ├── payments.sql      # Payment tables + server-side pricing
│   └── functions/        # create-order, verify-payment, refund-payment
└── admin/                # Admin panel (Vite + React)
```

---

## Run it locally

**Requirements:** Node.js LTS and the **Expo Go** app on your phone.

```bash
git clone https://github.com/AdityaSh454/gowheels.git
cd gowheels
npm install
npx expo start
```

Scan the QR code with Expo Go. With no `.env` file the app starts in **demo mode** with sample data.

**Connect a real backend (optional):**
1. Create a free Supabase project and follow [SUPABASE-SETUP.md](SUPABASE-SETUP.md).
2. Copy `.env.example` to `.env` and add your Supabase URL and publishable key.
3. Admin panel — see [ADMIN-SETUP.md](ADMIN-SETUP.md): `cd admin && npm install && npm run dev`.
4. Payments — see [PAYMENTS-SETUP.md](PAYMENTS-SETUP.md) (Razorpay test mode, no real money).

---

## Roadmap
- [ ] Razorpay webhook for payments completed after the app is closed
- [ ] Push notifications
- [ ] Android build (APK / Play Store)
- [ ] Deploy admin panel to Vercel

---

## Author

**Aditya Sharma** — [@AdityaSh454](https://github.com/AdityaSh454)

If you like this project, consider giving it a ⭐
