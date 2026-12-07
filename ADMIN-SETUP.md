# Phase 3 · Admin panel (website) — setup

Admin panel ek website hai jo aapke laptop ke browser me chalti hai. Same Supabase + same `.env` use karti hai.

## 1. Khud ko admin banao (ek baar)
1. VS Code me `supabase/admin.sql` kholo.
2. Neeche wali line me `YOUR-EMAIL@gmail.com` ki jagah **apna login email** likho:
   ```
   update public.profiles set is_admin = true where email = 'aapka-email@gmail.com';
   ```
3. Poori file copy → Supabase **SQL Editor → New query** → paste → **Run**.
4. Neeche result me aapka naam aur `is_admin = true` dikhna chahiye.

## 2. Admin panel chalao
VS Code me **naya terminal** kholo (Terminal → New Terminal — mobile app wala terminal chalne do):
```
cd admin
npm install
npm run dev
```
Browser me apne aap **http://localhost:5174** khul jaayega (na khule toh khud kholo).
Mobile app wala email + password daal ke login karo.

## Admin panel me kya hai
| Page | Kaam |
|---|---|
| Dashboard | Aaj ke pickups, chal rahe trips, revenue, pending approvals |
| Bookings | Saari bookings · search · **Picked up / Completed / Cancel** · customer ke licence ki photo |
| Host listings | Gaadi ki photos + RC/Insurance/PUC dekho → **Approve** ya **Reject (reason ke saath)** |
| Customers | Har customer ki details, documents, bookings · kisi ko admin banana |
| Fleet | Saari gaadiyan · **nayi gaadi add karo (photos ke saath)** · price badlo · on/off |
| Hubs | Pickup locations add / edit |

## Dhyan rakhein
- Trip **Completed** karne pe host ki earning apne aap 80% rent se badh jaati hai.
- Reject ka reason host ko app me dikhta hai.
- Cancel pe refund abhi **haath se** bhejna hai (payments Phase 4 me aayenge).
- Kisi aur ko admin banana ho: Customers → us person pe click → **Admin access** ON.
