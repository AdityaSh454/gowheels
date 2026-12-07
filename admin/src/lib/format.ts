export const rupees = (n: number | null | undefined) => '₹' + Math.round(n ?? 0).toLocaleString('en-IN');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dt = (s: string | null | undefined) => {
  if (!s) return '—';
  const d = new Date(s);
  const h = d.getHours() % 12 || 12;
  return `${d.getDate()} ${MON[d.getMonth()]}, ${h}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};
export const day = (s: string | null | undefined) => {
  if (!s) return '—';
  const d = new Date(s);
  return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
};
export const initials = (name?: string) => (name || '?').split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || '?';
