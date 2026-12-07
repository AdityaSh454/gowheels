// Razorpay payments through Supabase Edge Functions (create-order → checkout → verify-payment).
import { supabase } from './supabase';

export type PaymentOrder = {
  order_id: string;
  amount: number; // paise
  currency: string;
  key_id: string;
  quote: { name: string; days: number; rent: number; discount: number; taxes: number; deposit: number; total: number; coupon: string | null };
  prefill: { name: string; email: string; contact: string };
};
export type PaymentResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

export class FnError extends Error {
  status: number;
  extra: Record<string, unknown>;
  constructor(msg: string, status: number, extra: Record<string, unknown> = {}) {
    super(msg);
    this.status = status;
    this.extra = extra;
  }
}

/** Calls a Supabase Edge Function and turns errors into readable messages. */
export async function callFn<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    let msg = error.message;
    let status = 0;
    let extra: Record<string, unknown> = {};
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      status = ctx.status;
      try {
        extra = await ctx.json();
        msg = (extra.error as string) ?? (extra.message as string) ?? msg;
      } catch {
        /* not json */
      }
    }
    if (status === 404 && /function.*not found|NOT_FOUND/i.test(msg)) msg = 'not_deployed';
    if (/Failed to send a request|Network request failed|Failed to fetch/i.test(msg)) msg = 'No internet connection. Please try again.';
    throw new FnError(msg, status, extra);
  }
  return data as T;
}

/** The page shown inside the in-app browser that opens Razorpay Checkout. */
export function checkoutHtml(options: Record<string, unknown>) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;font-family:-apple-system,Roboto,sans-serif;color:#6B7280;background:#F5F6F8}</style></head>
<body><div id="m">Opening secure payment…</div>
<script>
function send(o){ (window.ReactNativeWebView||window.parent).postMessage(JSON.stringify(o), '*'); }
var s=document.createElement('script'); s.src='https://checkout.razorpay.com/v1/checkout.js';
s.onerror=function(){ send({type:'error',message:'Could not load Razorpay. Check your internet.'}); };
s.onload=function(){
  var opts=${JSON.stringify(options)};
  var lastError=null;
  opts.handler=function(r){ document.getElementById('m').innerText='Payment done. Confirming…'; send({type:'success',data:r}); };
  opts.modal={ondismiss:function(){ send({type:'dismiss',error:lastError}); }, confirm_close:true, escape:false};
  try{ var rz=new Razorpay(opts); rz.on('payment.failed',function(r){ lastError=r&&r.error; }); rz.open(); }
  catch(e){ send({type:'error',message:String(e)}); }
};
document.head.appendChild(s);
</script></body></html>`;
}
