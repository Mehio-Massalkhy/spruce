import { SERVICE_FEE } from './options';
import { toISODate } from './schedule';
import type { Booking } from './types';

export function bookingTotal(hourlyRate: number, hours: number): number {
  return Math.round((hourlyRate * hours + SERVICE_FEE) * 100) / 100;
}

export function isPastBooking(booking: Booking): boolean {
  return booking.date < toISODate(new Date());
}
