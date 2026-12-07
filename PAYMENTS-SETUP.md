# Phase 4 · Razorpay payments — setup (Test mode, free)

Payment ka flow:
1. App → **create-order** (server price calculate karta hai, Razorpay order banata hai)
2. App me Razorpay ka page khulta hai → user pay karta hai
3. App → **verify-payment** (server signature check karta hai → booking banti hai)
4. Admin cancel kare → **refund-payment** (paisa Razorpay se wapas)

Teeno "functions" Supabase pe chalte hain — sab browser se ho jaayega, koi naya tool install nahi karna.

---

## 1. Razorpay test keys lo
1. **dashboard.razorpay.com** → Sign up (email/phone).
2. Upar **Test Mode** ON rakho (Live nahi).
3. **Account & Settings → API Keys → Generate Test Key**.
4. Do cheezein copy karke kahin safe rakho:
   - **Key ID** — `rzp_test_...`
   - **Key Secret** — sirf ek baar dikhta hai ⚠️ kisi ko mat dena, app me mat daalna.

## 2. Supabase me secrets daalo
Supabase → **Edge Functions → Secrets** (ya Project Settings → Edge Functions) → **Add new secret**:

| Name | Value |
|---|---|
| `RAZORPAY_KEY_ID` | `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | aapka key secret |

Save.

## 3. Teeno functions deploy karo (3 baar same steps)
Supabase → **Edge Functions → Deploy a new function → Via Editor**:
1. Function name **exactly** likho: `create-order`
2. Editor me jo sample code hai, **sab delete** karo.
3. VS Code me `supabase/functions/create-order/index.ts` kholo → Ctrl+A → Ctrl+C → Supabase editor me paste.
4. **Deploy function** dabao.
5. Deploy ke baad function ke **Details / Settings** me **"Verify JWT" / "Enforce JWT verification" ko OFF** karo → Save.
   (Function khud login check karta hai.)

Phir yahi steps:
- `verify-payment` ← `supabase/functions/verify-payment/index.ts`
- `refund-payment` ← `supabase/functions/refund-payment/index.ts`

## 4. Database update
SQL Editor → New query → `supabase/payments.sql` paste → **Run** → "payments ready".
⚠️ Iske baad app sirf **payment ke baad** booking bana sakta hai.

## 5. App update
```
npm install
npx expo start -c
```
Admin panel: `cd admin` → `npm run dev`.

## 6. Test payment (koi asli paisa nahi katega)
App me gaadi book karo → **Pay** → Razorpay page khulega:
- **Netbanking** → koi bhi bank → **Success** dabao ✅ (sabse aasaan)
- ya **UPI** → UPI ID: `success@razorpay`
- Fail test: Netbanking → **Failure** dabao → "Payment failed" screen aayegi

Check:
- App me **Booking confirmed** + Trip me **Payment ID**
- Razorpay dashboard → **Transactions → Payments** me payment
- Admin panel → booking → **Razorpay payment** link
- Admin panel → **Cancel booking** → refund Razorpay se jaayega (Transactions → Refunds)

## Agar error aaye
| Error | Kya karo |
|---|---|
| "Payments are not set up yet (missing secrets…)" | Step 2 ke secrets check karo (naam exactly same). Phir bhi aaye toh secret `SERVICE_ROLE_KEY` add karo = Project Settings → API Keys → service_role / secret key |
| "Please log in again" | Function ka **Verify JWT OFF** karo (step 3.5), app me logout-login |
| Refund fail: "payment not captured" | Razorpay → Account & Settings → **Payment Capture → Automatic** |
| Pay dabane pe purana demo flow chal raha | Function ka naam galat hai ya deploy nahi hua (`create-order` exactly) |

## Live (asli paisa) kab?
Razorpay → **Activate account** (KYC: PAN, bank account, address / business details) → approve hone ke baad **Live keys** banao → Step 2 ke secrets me live keys daal do. App me kuch nahi badalna. Fee ~2% per payment.
