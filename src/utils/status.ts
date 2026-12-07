import type { Tone } from '../components/ui';
import type { BookingStatus } from '../store/AppStore';

export const statusLabel: Record<BookingStatus, [string, Tone]> = {
  confirmed: ['Confirmed', 'green'],
  ongoing: ['On trip', 'blue'],
  completed: ['Completed', 'gray'],
  cancelled: ['Cancelled', 'red'],
};
