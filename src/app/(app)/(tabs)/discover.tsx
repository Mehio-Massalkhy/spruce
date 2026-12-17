import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ProviderCard } from '@/components/cards/ProviderCard';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSheet } from '@/components/ui/FilterSheet';
import { InlineMessage } from '@/components/ui/InlineMessage';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useApp } from '@/context/AppContext';
import { filterProviders } from '@/lib/lookup';
import { HOME_AREA, SERVICE_FEE } from '@/lib/options';
import { money } from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';
import type { DiscoverFilters } from '@/lib/types';

const DEFAULT_FILTERS: DiscoverFilters = {
  kind: 'all',
  maxPrice: null,
  day: null,
  maxDistance: 10,
};

export default function DiscoverScreen() {
  const router = useRouter();
  const { catalog, session, loadError, refresh } = useApp();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const results = useMemo(
    () => filterProviders(catalog, query, filters),
    [catalog, query, filters],
  );

  const activeFilterCount = [
    filters.maxPrice !== null,
    filters.day !== null,
    filters.maxDistance !== DEFAULT_FILTERS.maxDistance,
  ].filter(Boolean).length;
  const hasFilters =
    query.trim().length > 0 || filters.kind !== 'all' || activeFilterCount > 0;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = session?.name.split(' ')[0] ?? 'there';

  function clearAll() {
    setQuery('');
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.topRow}>
        <View>
          <AppText variant="micro">{greeting}</AppText>
          <AppText variant="section">{firstName}</AppText>
        </View>
        <Pressable
          onPress={() => router.push('/account')}
          accessibilityRole="button"
          accessibilityLabel="Open your account"
          style={({ pressed }) => [pressed && styles.pressed]}>
          <Avatar name={session?.name ?? 'Guest'} tone={4} size={42} />
        </Pressable>
      </View>

      <View style={styles.heading}>
        <AppText variant="displaySmall">Find your clean</AppText>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={colors.primary} />
          <AppText variant="small" tone="soft">
            {HOME_AREA}
            {filters.maxDistance ? ` · within ${filters.maxDistance} km` : ' · any distance'}
          </AppText>
        </View>
      </View>

      <TextField
        value={query}
        onChangeText={setQuery}
        placeholder="Search cleaners, services or areas"
        leftIcon="search-outline"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        right={
          query ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : undefined
        }
      />

      <View style={styles.kindRow}>
        <Chip
          label="All"
          selected={filters.kind === 'all'}
          onPress={() => setFilters((current) => ({ ...current, kind: 'all' }))}
        />
        <Chip
          label="Companies"
          selected={filters.kind === 'company'}
          onPress={() => setFilters((current) => ({ ...current, kind: 'company' }))}
        />
        <Chip
          label="Independent"
          selected={filters.kind === 'independent'}
          onPress={() => setFilters((current) => ({ ...current, kind: 'independent' }))}
        />
      </View>

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => setFiltersOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Filters, ${activeFilterCount} active`}
          style={({ pressed }) => [styles.filterButton, pressed && styles.pressed]}>
          <Ionicons name="options-outline" size={16} color={colors.ink} />
          <AppText variant="label">Filters</AppText>
          {activeFilterCount > 0 ? (
            <View style={styles.filterCount}>
              <AppText variant="micro" tone="white" style={styles.filterCountText}>
                {activeFilterCount}
              </AppText>
            </View>
          ) : null}
        </Pressable>
        <AppText variant="caption">
          {results.length} {results.length === 1 ? 'pro' : 'pros'} available
        </AppText>
      </View>

      {loadError ? (
        <InlineMessage
          tone="warning"
          message={loadError}
          actionLabel="Try again"
          onAction={() => {
            refresh();
          }}
        />
      ) : null}

      {results.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title={hasFilters ? 'No matches this time' : 'No cleaners listed yet'}
          message={
            hasFilters
              ? 'Try a different service, rate or working day — or widen the distance.'
              : 'New cleaners and companies are added regularly. Check back soon.'
          }
          actionLabel={hasFilters ? 'Clear search & filters' : undefined}
          onAction={hasFilters ? clearAll : undefined}
        />
      ) : (
        <View style={styles.list}>
          {results.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              onPress={() =>
                router.push({ pathname: '/provider/[id]', params: { id: provider.id } })
              }
            />
          ))}
        </View>
      )}

      {results.length > 0 ? (
        <View style={styles.tipCard}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
          <View style={styles.tipText}>
            <AppText variant="label">How pricing works</AppText>
            <AppText variant="caption">
              Rates are per hour in USD and include products. A {money(SERVICE_FEE)} service fee is
              added at checkout.
            </AppText>
          </View>
        </View>
      ) : null}

      {results.length > 0 && hasFilters ? (
        <Button label="Clear search & filters" variant="quiet" onPress={clearAll} compact />
      ) : null}

      {filtersOpen ? (
        <FilterSheet
          initial={filters}
          resultCount={results.length}
          onClose={() => setFiltersOpen(false)}
          onApply={(next) => {
            setFilters(next);
            setFiltersOpen(false);
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.8,
  },
  heading: {
    gap: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  kindRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface,
    minHeight: 38,
  },
  filterCount: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCountText: {
    fontSize: 9,
    lineHeight: 11,
  },
  list: {
    gap: spacing.md,
  },
  tipCard: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.primaryTint,
    borderRadius: radii.md,
    padding: spacing.lg,
  },
  tipText: {
    flex: 1,
    gap: 3,
  },
});
