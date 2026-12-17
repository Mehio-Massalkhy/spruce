import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CleanerRow } from '@/components/cards/CleanerRow';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip, ChipWrap } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Rating } from '@/components/ui/Rating';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScheduleSummary } from '@/components/ui/ScheduleSummary';
import { useApp } from '@/context/AppContext';
import { filterCleaners, providerMinRate, providerSchedule } from '@/lib/lookup';
import { flagFor } from '@/lib/options';
import { money, scheduleSummary } from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';
import { WEEKDAYS, type Weekday } from '@/lib/types';

type IconName = ComponentProps<typeof Ionicons>['name'];

const RATE_FILTERS = [
  { label: 'Any rate', value: null },
  { label: 'Up to $12/hr', value: 12 },
  { label: 'Up to $14/hr', value: 14 },
  { label: 'Up to $17/hr', value: 17 },
];

export default function ProviderScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { catalog } = useApp();
  const [maxRate, setMaxRate] = useState<number | null>(null);
  const [day, setDay] = useState<Weekday | null>(null);

  const provider = catalog.find((item) => item.id === params.id);

  if (!provider) {
    return (
      <Screen>
        <ScreenHeader title="Provider" />
        <EmptyState
          icon="alert-circle-outline"
          title="We couldn't find that provider"
          message="The listing may have been removed. Head back to discover to browse everyone available."
          actionLabel="Back to discover"
          onAction={() => router.replace('/discover')}
        />
      </Screen>
    );
  }

  const isCompany = provider.kind === 'company';
  const cleaners = isCompany ? filterCleaners(provider, { maxRate, day }) : [];
  const teamSize = provider.workers.filter((worker) => worker.active).length;
  const hasCatalogueFilters = maxRate !== null || day !== null;
  const advertisedRate = isCompany ? providerMinRate(provider) : provider.hourlyRate;

  return (
    <Screen
      contentStyle={styles.content}
      footer={
        isCompany ? undefined : (
          <View style={styles.footerRow}>
            <View>
              <AppText variant="micro">Hourly rate</AppText>
              <AppText variant="title">
                {money(provider.hourlyRate)}
                <AppText variant="caption">/hr</AppText>
              </AppText>
            </View>
            <Button
              label={`Book ${provider.name.split(' ')[0]}`}
              icon="calendar-outline"
              onPress={() =>
                router.push({
                  pathname: '/book/[cleanerId]',
                  params: { cleanerId: provider.id },
                })
              }
              style={styles.footerButton}
            />
          </View>
        )
      }>
      <ScreenHeader
        title={isCompany ? 'Cleaning company' : 'Independent cleaner'}
        right={
          provider.verified ? (
            <Ionicons name="shield-checkmark" size={20} color={colors.primary} />
          ) : undefined
        }
      />

      <View style={styles.identityCard}>
        <View style={styles.identityTop}>
          <Avatar
            name={provider.name}
            emoji={provider.avatarEmoji}
            tone={provider.avatarTone}
            uri={provider.avatarUri}
            size={72}
            verified={provider.verified}
            ring
          />
          <View style={styles.identityText}>
            <AppText variant="title">{provider.name}</AppText>
            <AppText variant="small" tone="soft">
              {provider.tagline}
            </AppText>
            <Rating value={provider.rating} reviews={provider.reviews} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <Stat icon="star-outline" label="Rating" value={provider.rating.toFixed(1)} />
          <Stat
            icon="location-outline"
            label="Distance"
            value={`${provider.distanceKm.toFixed(1)} km`}
          />
          <Stat
            icon="pricetag-outline"
            label={isCompany ? 'From' : 'Rate'}
            value={`${money(advertisedRate)}/hr`}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="section">About</AppText>
        <AppText variant="body" tone="soft">
          {provider.bio}
        </AppText>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={14} color={colors.muted} />
          <AppText variant="caption">{provider.responseTime}</AppText>
          <View style={styles.metaDot} />
          <AppText variant="caption">
            {flagFor(provider.nationality)} {provider.nationality}
          </AppText>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="section">Services</AppText>
        <View style={styles.services}>
          {provider.services.map((service) => (
            <View key={service} style={styles.serviceTag}>
              <Ionicons name="checkmark" size={13} color={colors.primary} />
              <AppText variant="small" tone="soft">
                {service}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      {isCompany ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <AppText variant="section">Meet the team</AppText>
              <AppText variant="caption">
                {teamSize} {teamSize === 1 ? 'cleaner' : 'cleaners'} · filter by rate and availability
              </AppText>
            </View>
          </View>

          <View style={styles.filters}>
            <AppText variant="label">Hourly rate</AppText>
            <ChipWrap>
              {RATE_FILTERS.map((option) => (
                <Chip
                  key={option.label}
                  label={option.label}
                  selected={maxRate === option.value}
                  onPress={() => setMaxRate(option.value)}
                />
              ))}
            </ChipWrap>
            <AppText variant="label" style={styles.filterLabel}>
              Available on
            </AppText>
            <ChipWrap>
              <Chip label="Any day" selected={day === null} onPress={() => setDay(null)} />
              {WEEKDAYS.map((weekday) => (
                <Chip
                  key={weekday}
                  label={weekday}
                  selected={day === weekday}
                  onPress={() => setDay(weekday)}
                />
              ))}
            </ChipWrap>
          </View>

          {cleaners.length === 0 ? (
            <EmptyState
              icon="people-outline"
              title={teamSize === 0 ? 'No cleaners listed yet' : 'No cleaners match those filters'}
              message={
                teamSize === 0
                  ? 'This company has not added any team members yet. Try an independent cleaner instead.'
                  : 'Try a higher rate or a different working day.'
              }
              actionLabel={hasCatalogueFilters ? 'Reset team filters' : 'Back to discover'}
              onAction={() => {
                if (hasCatalogueFilters) {
                  setMaxRate(null);
                  setDay(null);
                } else {
                  router.replace('/discover');
                }
              }}
            />
          ) : (
            <View style={styles.cleanerList}>
              {cleaners.map((cleaner) => (
                <CleanerRow
                  key={cleaner.id}
                  cleaner={cleaner}
                  onPress={() =>
                    router.push({
                      pathname: '/book/[cleanerId]',
                      params: { cleanerId: cleaner.id },
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>
      ) : (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="section">Working hours</AppText>
            <AppText variant="caption">{scheduleSummary(provider.schedule)}</AppText>
          </View>
          <ScheduleSummary schedule={provider.schedule} />
          <AppText variant="caption">
            Choose any available day and start time on the booking screen.
          </AppText>
        </View>
      )}
    </Screen>
  );
}

function Stat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={15} color={colors.primary} />
      <AppText variant="micro" style={styles.statLabel}>
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  identityCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  identityTop: {
    flexDirection: 'row',
    gap: spacing.lg,
    alignItems: 'center',
  },
  identityText: {
    flex: 1,
    gap: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
  },
  stat: {
    flex: 1,
    gap: 2,
    alignItems: 'flex-start',
  },
  statLabel: {
    fontSize: 9,
  },
  section: {
    gap: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.lineStrong,
    marginHorizontal: 2,
  },
  services: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  serviceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  filters: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  filterLabel: {
    marginTop: spacing.sm,
  },
  cleanerList: {
    gap: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  footerButton: {
    flex: 1,
  },
});
