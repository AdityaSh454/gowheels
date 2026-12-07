// Sample data so the app works end-to-end before a real backend is connected.
// Later these will come from the database (e.g. Supabase).

export type VehicleType = 'car' | 'bike';

export type Hub = {
  id: string;
  name: string;
  area: string;
  timings: string;
  vehicles: number;
};

export type Vehicle = {
  id: string;
  name: string;
  type: VehicleType;
  category: string;
  year: number;
  fuel: string;
  transmission: string;
  seats: number;
  reg: string;
  pricePerDay: number;
  pricePerHour: number;
  deposit: number;
  freeKmPerDay: number;
  extraKm: number;
  rating: number;
  trips: number;
  hubId: string;
  host: string | null; // null = GoWheels own fleet
  tag?: string;
  active?: boolean; // false = removed/paused, kept only for old bookings
  photos?: string[]; // public photo links (first = cover)
};

export const cities = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Pune', 'Hyderabad'];

export const hubs: Hub[] = [
  { id: 'indiranagar', name: 'Indiranagar Hub', area: '100 Ft Road', timings: '8 AM–10 PM', vehicles: 24 },
  { id: 'koramangala', name: 'Koramangala Hub', area: '5th Block', timings: '7 AM–11 PM', vehicles: 31 },
  { id: 'hsr', name: 'HSR Layout Hub', area: 'Sector 2', timings: '8 AM–10 PM', vehicles: 18 },
  { id: 'whitefield', name: 'Whitefield Hub', area: 'ITPL Main Rd', timings: '8 AM–9 PM', vehicles: 0 },
];

export const vehicles: Vehicle[] = [
  { id: 'v1', name: 'Maruti Swift', type: 'car', category: 'Hatchback', year: 2023, fuel: 'Petrol', transmission: 'Manual', seats: 5, reg: 'KA 05 MN 8812', pricePerDay: 1499, pricePerHour: 129, deposit: 2000, freeKmPerDay: 300, extraKm: 10, rating: 4.8, trips: 210, hubId: 'indiranagar', host: null, tag: 'Best value' },
  { id: 'v2', name: 'Hyundai Creta', type: 'car', category: 'SUV', year: 2024, fuel: 'Diesel', transmission: 'Automatic', seats: 5, reg: 'KA 01 AB 1234', pricePerDay: 2799, pricePerHour: 219, deposit: 3000, freeKmPerDay: 300, extraKm: 12, rating: 4.7, trips: 128, hubId: 'indiranagar', host: 'Amit S.', tag: 'Popular' },
  { id: 'v3', name: 'Tata Nexon EV', type: 'car', category: 'SUV', year: 2024, fuel: 'Electric', transmission: 'Automatic', seats: 5, reg: 'KA 01 EV 2210', pricePerDay: 2499, pricePerHour: 199, deposit: 3000, freeKmPerDay: 250, extraKm: 12, rating: 4.9, trips: 96, hubId: 'indiranagar', host: null, tag: '1 left' },
  { id: 'v4', name: 'Honda City', type: 'car', category: 'Sedan', year: 2024, fuel: 'Petrol', transmission: 'Automatic', seats: 5, reg: 'KA 01 HC 4410', pricePerDay: 2299, pricePerHour: 179, deposit: 3000, freeKmPerDay: 300, extraKm: 12, rating: 4.6, trips: 140, hubId: 'hsr', host: 'Neha G.' },
  { id: 'v5', name: 'Toyota Innova Crysta', type: 'car', category: 'MUV', year: 2023, fuel: 'Diesel', transmission: 'Manual', seats: 7, reg: 'KA 51 TI 0098', pricePerDay: 3999, pricePerHour: 299, deposit: 5000, freeKmPerDay: 300, extraKm: 15, rating: 4.8, trips: 88, hubId: 'koramangala', host: null },
  { id: 'v6', name: 'Hyundai i20', type: 'car', category: 'Hatchback', year: 2023, fuel: 'Petrol', transmission: 'Manual', seats: 5, reg: 'KA 03 HI 2201', pricePerDay: 1699, pricePerHour: 139, deposit: 2000, freeKmPerDay: 300, extraKm: 10, rating: 4.5, trips: 64, hubId: 'koramangala', host: null },
  { id: 'b1', name: 'Royal Enfield Classic 350', type: 'bike', category: 'Premium bike', year: 2024, fuel: 'Petrol', transmission: 'Manual', seats: 2, reg: 'KA 03 RE 7781', pricePerDay: 1199, pricePerHour: 119, deposit: 3000, freeKmPerDay: 200, extraKm: 6, rating: 4.8, trips: 152, hubId: 'koramangala', host: 'Vikas R.', tag: 'Popular' },
  { id: 'b2', name: 'Honda Activa 6G', type: 'bike', category: 'Scooter', year: 2023, fuel: 'Petrol', transmission: 'Automatic', seats: 2, reg: 'KA 03 HX 5521', pricePerDay: 499, pricePerHour: 49, deposit: 1000, freeKmPerDay: 150, extraKm: 4, rating: 4.6, trips: 300, hubId: 'indiranagar', host: null, tag: 'Best value' },
  { id: 'b3', name: 'Bajaj Pulsar NS200', type: 'bike', category: 'Bike 150–200cc', year: 2024, fuel: 'Petrol', transmission: 'Manual', seats: 2, reg: 'KA 05 BP 3321', pricePerDay: 799, pricePerHour: 79, deposit: 1500, freeKmPerDay: 200, extraKm: 5, rating: 4.7, trips: 110, hubId: 'indiranagar', host: null },
  { id: 'b4', name: 'TVS Jupiter', type: 'bike', category: 'Scooter', year: 2023, fuel: 'Petrol', transmission: 'Automatic', seats: 2, reg: 'KA 01 TJ 6610', pricePerDay: 449, pricePerHour: 45, deposit: 1000, freeKmPerDay: 150, extraKm: 4, rating: 4.5, trips: 75, hubId: 'hsr', host: null },
];

export type Coupon = { code: string; title: string; desc: string; valid: string; percent?: number; flat?: number; max?: number; min?: number; bikesOnly?: boolean };

export const coupons: Coupon[] = [
  { code: 'FIRST20', title: '20% off your first trip', desc: 'Up to ₹1,500 off · min. booking ₹2,000', valid: 'Valid till 31 Oct', percent: 20, max: 1500, min: 2000 },
  { code: 'WEEKEND10', title: '10% off weekend trips', desc: 'Pickups Fri–Sun · up to ₹800 off', valid: 'Valid till 30 Nov', percent: 10, max: 800 },
  { code: 'BIKE99', title: '₹99 off on bikes', desc: 'On bike rentals above ₹799', valid: 'Valid till 15 Nov', flat: 99, min: 799, bikesOnly: true },
];

export const faqs = [
  'How does the security deposit work?',
  'What documents do I need?',
  'How do I extend my trip?',
  'What if I return the vehicle late?',
  'When will I get my refund?',
];

export const transactions = [
  { id: 't1', title: 'Payment · GW-10390', sub: '4 Oct · Card', amount: -4120 },
  { id: 't2', title: 'Deposit refund · GW-10390', sub: '7 Oct · Processing', amount: 3000 },
  { id: 't3', title: 'Cancellation refund · GW-10377', sub: '28 Sep · Completed', amount: 2140 },
];

export const vehicleById = (id: string) => vehicles.find((v) => v.id === id);
export const hubById = (id: string) => hubs.find((h) => h.id === id) ?? hubs[0];

/** Replace the catalog with data from the database (keeps the same arrays so all screens see it). */
export function replaceCatalog(newHubs: Hub[], newVehicles: Vehicle[]) {
  hubs.splice(0, hubs.length, ...newHubs.map((h) => ({ ...h, vehicles: newVehicles.filter((v) => v.hubId === h.id && v.active !== false).length })));
  vehicles.splice(0, vehicles.length, ...newVehicles);
}
