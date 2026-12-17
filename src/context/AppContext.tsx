import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import {
  apiRequest,
  ApiError,
  bookingFromApi,
  numericId,
  providerFromApi,
  workerFromApi,
  type ApiAuthResponse,
  type ApiBooking,
  type ApiCleaner,
  type ApiProvider,
  type ApiUser,
} from '@/lib/api';
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from '@/lib/storage';
import type {
  Booking,
  BookingUpdate,
  Cleaner,
  CreateBookingInput,
  LoginMode,
  Provider,
  ProviderProfileInput,
  RegisterInput,
  Session,
  WorkerInput,
} from '@/lib/types';

type LoginResult = { ok: true } | { ok: false; error: string };

type StoredAuth = { token: string; session: Session };

type AppContextValue = {
  session: Session | null;
  catalog: Provider[];
  bookings: Booking[];
  isLoading: boolean;
  loadError: string | null;
  login: (email: string, password: string, mode: LoginMode) => Promise<LoginResult>;
  register: (input: RegisterInput) => Promise<LoginResult>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  createBooking: (input: CreateBookingInput) => Promise<Booking>;
  updateBooking: (id: string, changes: BookingUpdate) => Promise<void>;
  deleteBooking: (id: string) => Promise<void>;
  updateProvider: (providerId: string, changes: Partial<ProviderProfileInput>) => Promise<void>;
  addWorker: (providerId: string, input: WorkerInput) => Promise<Cleaner>;
  updateWorker: (providerId: string, workerId: string, changes: Partial<WorkerInput>) => Promise<void>;
  deleteWorker: (providerId: string, workerId: string) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

const SERVER_ERROR = 'Could not reach the Spruce server. Check that the server is running and try again.';

function sessionFromUser(user: ApiUser): Session {
  return {
    id: String(user.id),
    role: user.role,
    email: user.email,
    name: user.name,
    providerId: user.providerId ? `p-${user.providerId}` : undefined,
    providerKind: user.providerKind ?? undefined,
  };
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function doorError(nextSession: Session, mode: LoginMode): string | null {
  if (mode === 'customer' && nextSession.role === 'provider') {
    return 'That email belongs to a provider account. Choose the Independent or Company tab.';
  }
  if (mode !== 'customer' && nextSession.role === 'customer') {
    return 'That email belongs to a customer account. Choose the Customer tab.';
  }
  if (mode !== 'customer' && nextSession.providerKind !== mode) {
    return nextSession.providerKind === 'company'
      ? 'That is a cleaning company account. Choose the Company tab.'
      : 'That is an independent cleaner account. Choose the Independent tab.';
  }
  return null;
}

async function fetchProviders(): Promise<Provider[]> {
  const raw = await apiRequest<ApiProvider[]>('/providers');
  return raw.map(providerFromApi);
}

async function fetchBookings(token: string): Promise<Booking[]> {
  const raw = await apiRequest<ApiBooking[]>('/bookings', { token });
  return raw.map(bookingFromApi);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Provider[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const tokenRef = useRef<string | null>(null);
  const sessionRef = useRef<Session | null>(null);

  async function storeAuth(token: string, nextSession: Session) {
    tokenRef.current = token;
    sessionRef.current = nextSession;
    setSession(nextSession);
    try {
      await writeJSON(STORAGE_KEYS.auth, { token, session: nextSession } satisfies StoredAuth);
    } catch {
      // The session still works for this run even if it cannot be remembered.
    }
  }

  async function clearAuth() {
    tokenRef.current = null;
    sessionRef.current = null;
    setSession(null);
    await removeKey(STORAGE_KEYS.auth);
  }

  async function loadData(token: string | null) {
    const [nextCatalog, nextBookings] = await Promise.all([
      fetchProviders(),
      token ? fetchBookings(token) : Promise.resolve<Booking[]>([]),
    ]);
    setCatalog(nextCatalog);
    setBookings(nextBookings);
    setLoadError(null);
  }

  async function refresh() {
    try {
      await loadData(tokenRef.current);
    } catch (error) {
      setLoadError(errorMessage(error, SERVER_ERROR));
    }
  }

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const stored = await readJSON<StoredAuth>(STORAGE_KEYS.auth);

        if (stored?.token && stored.session) {
          try {
            const user = await apiRequest<ApiUser>('/auth/me', { token: stored.token });
            if (!active) return;
            const nextSession = sessionFromUser(user);
            tokenRef.current = stored.token;
            sessionRef.current = nextSession;
            setSession(nextSession);
            if (JSON.stringify(nextSession) !== JSON.stringify(stored.session)) {
              await writeJSON(STORAGE_KEYS.auth, {
                token: stored.token,
                session: nextSession,
              } satisfies StoredAuth);
            }
          } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
              await removeKey(STORAGE_KEYS.auth);
            } else {
              // The server is unreachable. Keep the saved session so the user can retry.
              tokenRef.current = stored.token;
              sessionRef.current = stored.session;
              setSession(stored.session);
            }
          }
        }

        if (!active) return;

        const [nextCatalog, nextBookings] = await Promise.all([
          fetchProviders(),
          tokenRef.current ? fetchBookings(tokenRef.current) : Promise.resolve<Booking[]>([]),
        ]);
        if (!active) return;

        setCatalog(nextCatalog);
        setBookings(nextBookings);
      } catch (error) {
        if (!active) return;
        setLoadError(errorMessage(error, SERVER_ERROR));
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  async function loadDataAfterAuth(token: string) {
    try {
      await loadData(token);
    } catch (error) {
      setLoadError(errorMessage(error, SERVER_ERROR));
    }
  }

  async function login(email: string, password: string, mode: LoginMode): Promise<LoginResult> {
    try {
      const response = await apiRequest<ApiAuthResponse>('/auth/login', {
        method: 'POST',
        body: { email: email.trim().toLowerCase(), password },
      });

      const nextSession = sessionFromUser(response.user);
      const mismatch = doorError(nextSession, mode);
      if (mismatch) {
        return { ok: false, error: mismatch };
      }

      await storeAuth(response.token, nextSession);
      await loadDataAfterAuth(response.token);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error, 'Sign in failed. Try again.') };
    }
  }

  async function register(input: RegisterInput): Promise<LoginResult> {
    try {
      const response = await apiRequest<ApiAuthResponse>('/auth/register', {
        method: 'POST',
        body: input,
      });

      await storeAuth(response.token, sessionFromUser(response.user));
      await loadDataAfterAuth(response.token);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error, 'Your account could not be created. Try again.') };
    }
  }

  async function logout() {
    await clearAuth();
    setBookings([]);
  }

  async function authedRequest<T>(
    path: string,
    options: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown } = {},
  ): Promise<T> {
    const token = tokenRef.current;
    if (!token) {
      throw new Error('Your session has ended. Sign in again.');
    }

    try {
      return await apiRequest<T>(path, { ...options, token });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await clearAuth();
        setBookings([]);
      }
      throw error;
    }
  }

  async function createBooking(input: CreateBookingInput): Promise<Booking> {
    const raw = await authedRequest<ApiBooking>('/bookings', { method: 'POST', body: input });
    const booking = bookingFromApi(raw);
    setBookings((current) => [booking, ...current.filter((item) => item.id !== booking.id)]);
    return booking;
  }

  async function updateBooking(id: string, changes: BookingUpdate) {
    const raw = await authedRequest<ApiBooking>(`/bookings/${numericId(id)}`, {
      method: 'PATCH',
      body: changes,
    });
    const booking = bookingFromApi(raw);
    setBookings((current) => current.map((item) => (item.id === booking.id ? booking : item)));
  }

  async function deleteBooking(id: string) {
    await authedRequest<void>(`/bookings/${numericId(id)}`, { method: 'DELETE' });
    setBookings((current) => current.filter((booking) => booking.id !== id));
  }

  async function updateProvider(providerId: string, changes: Partial<ProviderProfileInput>) {
    const raw = await authedRequest<ApiProvider>(`/providers/${numericId(providerId)}`, {
      method: 'PATCH',
      body: { ...changes, avatarUri: changes.avatarUri ?? null },
    });
    const provider = providerFromApi(raw);
    setCatalog((current) => current.map((item) => (item.id === provider.id ? provider : item)));

    const currentSession = sessionRef.current;
    if (
      currentSession?.role === 'provider' &&
      currentSession.providerId === providerId &&
      provider.name !== currentSession.name
    ) {
      const nextSession = { ...currentSession, name: provider.name };
      sessionRef.current = nextSession;
      setSession(nextSession);
      const token = tokenRef.current;
      if (token) {
        try {
          await writeJSON(STORAGE_KEYS.auth, { token, session: nextSession } satisfies StoredAuth);
        } catch {
          // Renaming still applies for this run.
        }
      }
    }
  }

  async function addWorker(providerId: string, input: WorkerInput): Promise<Cleaner> {
    const raw = await authedRequest<ApiCleaner>(`/providers/${numericId(providerId)}/workers`, {
      method: 'POST',
      body: { ...input, avatarUri: input.avatarUri ?? null },
    });
    const worker = workerFromApi(raw, providerId);
    setCatalog((current) =>
      current.map((item) =>
        item.id === providerId ? { ...item, workers: [...item.workers, worker] } : item,
      ),
    );
    return worker;
  }

  async function updateWorker(providerId: string, workerId: string, changes: Partial<WorkerInput>) {
    const raw = await authedRequest<ApiCleaner>(
      `/providers/${numericId(providerId)}/workers/${numericId(workerId)}`,
      { method: 'PATCH', body: { ...changes, avatarUri: changes.avatarUri ?? null } },
    );
    const worker = workerFromApi(raw, providerId);
    setCatalog((current) =>
      current.map((item) =>
        item.id === providerId
          ? {
              ...item,
              workers: item.workers.map((member) =>
                member.id === worker.id ? worker : member,
              ),
            }
          : item,
      ),
    );
  }

  async function deleteWorker(providerId: string, workerId: string) {
    await authedRequest<void>(`/providers/${numericId(providerId)}/workers/${numericId(workerId)}`, {
      method: 'DELETE',
    });
    setCatalog((current) =>
      current.map((item) =>
        item.id === providerId
          ? { ...item, workers: item.workers.filter((member) => member.id !== workerId) }
          : item,
      ),
    );
  }

  return (
    <AppContext.Provider
      value={{
        session,
        catalog,
        bookings,
        isLoading,
        loadError,
        login,
        register,
        logout,
        refresh,
        createBooking,
        updateBooking,
        deleteBooking,
        updateProvider,
        addWorker,
        updateWorker,
        deleteWorker,
      }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
