export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export type Role = 'customer' | 'provider';
export type ProviderKind = 'company' | 'independent';
/** The three separate doors into login and registration. */
export type LoginMode = 'customer' | ProviderKind;
export type BookingStatus = 'upcoming' | 'cancelled';

export type ScheduleBlock = {
  day: Weekday;
  /** 24-hour time, e.g. "09:00". */
  start: string;
  /** 24-hour time, e.g. "17:00". */
  end: string;
};

export type Cleaner = {
  id: string;
  providerId: string;
  name: string;
  nationality: string;
  bio: string;
  hourlyRate: number;
  rating: number;
  reviews: number;
  services: string[];
  schedule: ScheduleBlock[];
  /** Emoji used as the profile picture; empty string falls back to initials. */
  avatarEmoji: string;
  avatarTone: number;
  /** Uploaded photo; takes precedence over the emoji/initials. */
  avatarUri?: string;
  active: boolean;
};

export type Provider = {
  id: string;
  kind: ProviderKind;
  name: string;
  tagline: string;
  bio: string;
  city: string;
  distanceKm: number;
  rating: number;
  reviews: number;
  avatarEmoji: string;
  avatarTone: number;
  /** Uploaded photo; takes precedence over the emoji/initials. */
  avatarUri?: string;
  verified: boolean;
  responseTime: string;
  services: string[];
  /** Minimum hourly rate for companies, own rate for independents. */
  hourlyRate: number;
  nationality: string;
  schedule: ScheduleBlock[];
  workers: Cleaner[];
};

export type Booking = {
  id: string;
  providerId: string;
  providerName: string;
  cleanerId: string;
  cleanerName: string;
  /** ISO date (yyyy-mm-dd). */
  date: string;
  /** 24-hour start time (HH:mm). */
  startTime: string;
  hours: number;
  hourlyRate: number;
  total: number;
  address: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
};

export type Session = {
  id: string;
  role: Role;
  email: string;
  name: string;
  providerId?: string;
  providerKind?: ProviderKind;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: Role;
  providerKind?: ProviderKind;
  providerName?: string;
};

export type DemoAccount = {
  email: string;
  password: string;
  role: Role;
  name: string;
  providerId?: string;
  providerKind?: ProviderKind;
  description: string;
};

export type DiscoverFilters = {
  kind: 'all' | 'company' | 'independent';
  maxPrice: number | null;
  day: Weekday | null;
  maxDistance: number | null;
};

export type CleanerFilters = {
  maxRate: number | null;
  day: Weekday | null;
};

export type CreateBookingInput = {
  cleanerId: string;
  date: string;
  startTime: string;
  hours: number;
  address: string;
  notes: string;
};

export type BookingUpdate = {
  date: string;
  startTime: string;
  hours: number;
  address: string;
  notes: string;
};

export type WorkerInput = {
  name: string;
  nationality: string;
  hourlyRate: number;
  bio: string;
  services: string[];
  schedule: ScheduleBlock[];
  active: boolean;
  avatarEmoji: string;
  avatarTone: number;
  avatarUri?: string;
};

export type ProviderProfileInput = {
  name: string;
  tagline: string;
  city: string;
  nationality: string;
  hourlyRate: number;
  bio: string;
  services: string[];
  schedule: ScheduleBlock[];
  avatarEmoji: string;
  avatarTone: number;
  avatarUri?: string;
};
