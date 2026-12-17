import type { Booking, Cleaner, Provider, ProviderKind, Role } from './types';

/** Base URL of the Spruce Express API. Set EXPO_PUBLIC_API_URL for a device or emulator. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Could not reach the Spruce server. Check that the server is running and try again.',
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Something went wrong. Try again.';
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export type ApiUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  providerKind?: ProviderKind;
  providerId?: number;
};

export type ApiAuthResponse = { token: string; user: ApiUser };

export type ApiCleaner = Omit<Cleaner, 'id' | 'providerId'> & { id: number; providerId: number };

export type ApiProvider = Omit<Provider, 'id' | 'workers'> & { id: number; workers: ApiCleaner[] };

export type ApiBooking = Omit<Booking, 'id' | 'providerId'> & {
  id: number;
  userId: number;
  providerId: number;
};

/** API IDs are numbers. The app uses prefixed string IDs ("p-1", "c-2") so they never collide. */
export function numericId(id: string): number {
  return Number(id.replace(/^[a-z]+-/, ''));
}

export function providerFromApi(raw: ApiProvider): Provider {
  const id = `p-${raw.id}`;
  return {
    ...raw,
    id,
    workers: raw.workers.map((worker) => ({
      ...worker,
      id: `c-${worker.id}`,
      providerId: id,
    })),
  };
}

export function workerFromApi(raw: ApiCleaner, providerId: string): Cleaner {
  return {
    ...raw,
    id: `c-${raw.id}`,
    providerId,
  };
}

export function bookingFromApi(raw: ApiBooking): Booking {
  return {
    ...raw,
    id: String(raw.id),
    providerId: `p-${raw.providerId}`,
  };
}
