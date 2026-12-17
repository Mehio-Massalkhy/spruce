import type {
  Cleaner,
  CleanerFilters,
  DiscoverFilters,
  Provider,
  Weekday,
} from './types';

export function providerAsCleaner(provider: Provider): Cleaner {
  return {
    id: provider.id,
    providerId: provider.id,
    name: provider.name,
    nationality: provider.nationality,
    bio: provider.bio,
    hourlyRate: provider.hourlyRate,
    rating: provider.rating,
    reviews: provider.reviews,
    services: provider.services,
    schedule: provider.schedule,
    avatarEmoji: provider.avatarEmoji,
    avatarTone: provider.avatarTone,
    avatarUri: provider.avatarUri,
    active: true,
  };
}

export function providerMinRate(provider: Provider): number {
  const activeRates = provider.workers.filter((worker) => worker.active).map((worker) => worker.hourlyRate);
  return activeRates.length > 0 ? Math.min(...activeRates) : provider.hourlyRate;
}

export function findCleaner(
  catalog: Provider[],
  cleanerId: string,
): { provider: Provider; cleaner: Cleaner } | null {
  for (const provider of catalog) {
    if (provider.kind === 'independent' && provider.id === cleanerId) {
      return { provider, cleaner: providerAsCleaner(provider) };
    }
    const worker = provider.workers.find((item) => item.id === cleanerId);
    if (worker) return { provider, cleaner: worker };
  }
  return null;
}

export function providerSchedule(provider: Provider) {
  if (provider.kind === 'independent') return provider.schedule;
  return provider.workers
    .filter((worker) => worker.active)
    .flatMap((worker) => worker.schedule);
}

export function isProviderAvailableOn(provider: Provider, day: Weekday): boolean {
  if (provider.kind === 'independent') {
    return provider.schedule.some((block) => block.day === day);
  }
  return provider.workers.some(
    (worker) => worker.active && worker.schedule.some((block) => block.day === day),
  );
}

function matchesQuery(provider: Provider, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    provider.name,
    provider.city,
    provider.tagline,
    provider.bio,
    provider.nationality,
    ...provider.services,
    ...provider.workers.flatMap((worker) => [
      worker.name,
      worker.nationality,
      ...worker.services,
    ]),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

export function filterProviders(
  catalog: Provider[],
  query: string,
  filters: DiscoverFilters,
): Provider[] {
  return catalog
    .filter((provider) => {
      if (filters.kind !== 'all' && provider.kind !== filters.kind) return false;
      if (filters.maxDistance !== null && provider.distanceKm > filters.maxDistance) return false;
      if (filters.maxPrice !== null && providerMinRate(provider) > filters.maxPrice) return false;
      if (filters.day !== null && !isProviderAvailableOn(provider, filters.day)) return false;
      return matchesQuery(provider, query);
    })
    .sort((a, b) => b.rating - a.rating || a.distanceKm - b.distanceKm);
}

export function filterCleaners(provider: Provider, filters: CleanerFilters): Cleaner[] {
  return provider.workers
    .filter((worker) => worker.active)
    .filter((worker) => (filters.maxRate === null ? true : worker.hourlyRate <= filters.maxRate))
    .filter((worker) =>
      filters.day === null
        ? true
        : worker.schedule.some((block) => block.day === filters.day),
    )
    .sort((a, b) => b.rating - a.rating || a.hourlyRate - b.hourlyRate);
}

export function providerById(catalog: Provider[], providerId: string | undefined): Provider | null {
  if (!providerId) return null;
  return catalog.find((provider) => provider.id === providerId) ?? null;
}
