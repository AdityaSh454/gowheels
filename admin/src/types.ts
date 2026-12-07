export type Profile = {
  id: string; name: string; phone: string; email: string; dob: string; gender: string; emergency: string;
  docs: { dlFront?: string | false; dlBack?: string | false; idProof?: string | false } | null; payout: Record<string, string> | null;
  is_admin: boolean; created_at: string;
};
export type Hub = { id: string; name: string; area: string; timings: string; city: string };
export type Vehicle = {
  id: string; name: string; type: 'car' | 'bike'; category: string; year: number; fuel: string; transmission: string; seats: number; reg: string;
  price_per_day: number; price_per_hour: number; deposit: number; free_km_per_day: number; extra_km: number; rating: number; trips: number;
  hub_id: string; host_name: string | null; tag: string | null; listing_id: string | null; active: boolean; photos: string[] | null;
};
export type Booking = {
  id: string; user_id: string; vehicle_id: string; hub_id: string; pickup: string; dropoff: string;
  status: 'confirmed' | 'ongoing' | 'completed' | 'cancelled'; rent: number; discount: number; taxes: number; deposit: number; total: number;
  coupon: string | null; paid_via: string; booked_at: string; rated: boolean; rating: number | null; review: string | null; cancel_reason: string | null; refund: number | null;
  payment_id?: string | null; order_id?: string | null; refund_id?: string | null;
};
export type Listing = {
  id: string; owner_id: string; type: 'car' | 'bike'; brand: string; model: string; year: number; fuel: string; transmission: string; reg: string;
  photos: string[]; photo_urls: Record<string, string> | null; price: number; hub_id: string; docs: Record<string, string | boolean> | null;
  status: 'review' | 'live' | 'rejected'; available: boolean; earned: number; admin_note: string | null; created_at: string;
};
