import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { InlineMessage } from '@/components/ui/InlineMessage';
import { Rating } from '@/components/ui/Rating';
import { Screen } from '@/components/ui/Screen';
import { ScheduleSummary } from '@/components/ui/ScheduleSummary';
import { useApp } from '@/context/AppContext';
import { flagFor } from '@/lib/options';
import { providerMinRate } from '@/lib/lookup';
import { money, nextAvailabilityLabel, scheduleSummary } from '@/lib/schedule';
import { cardShadow, colors, radii, spacing } from '@/lib/theme';
import type { Cleaner } from '@/lib/types';

export default function StudioScreen() {
  const router = useRouter();
  const { session, catalog } = useApp();
  const provider = catalog.find((item) => item.id === session?.providerId) ?? null;

  if (session?.role !== 'provider') return <Redirect href="/discover" />;

  if (!provider) {
    return (
      <Screen>
        <AppText variant="displaySmall">Studio</AppText>
        <EmptyState
          icon="briefcase-outline"
          title="No listing found"
          message="We couldn't load your business listing. Try signing out and back in."
          actionLabel="Open account"
          onAction={() => router.push('/account')}
        />
      </Screen>
    );
  }

  const isCompany = provider.kind === 'company';
  const activeTeam = provider.workers.filter((worker) => worker.active).length;
  const hourlyRate = isCompany ? providerMinRate(provider) : provider.hourlyRate;

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.heading}>
        <View style={styles.headingText}>
          <AppText variant="micro">Provider studio</AppText>
          <AppText variant="displaySmall">Your business</AppText>
        </View>
        <View style={styles.kindPill}>
          <Ionicons
            name={isCompany ? 'business-outline' : 'person-outline'}
            size={13}
            color={colors.primary}
          />
          <AppText variant="caption" tone="primary" style={styles.kindText}>
            {isCompany ? 'Company' : 'Independent'}
          </AppText>
        </View>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          <Avatar
            name={provider.name}
            emoji={provider.avatarEmoji}
            tone={provider.avatarTone}
            uri={provider.avatarUri}
            size={62}
            verified={provider.verified}
          />
          <View style={styles.profileText}>
            <AppText variant="section" numberOfLines={1}>
              {provider.name}
            </AppText>
            <AppText variant="caption" numberOfLines={2}>
              {provider.tagline}
            </AppText>
            <Rating value={provider.rating} reviews={provider.reviews} />
          </View>
        </View>
        <View style={styles.metaRow}>
          <Meta icon="location-outline" text={provider.city} />
          <Meta icon="flag-outline" text={`${flagFor(provider.nationality)} ${provider.nationality}`} />
          <Meta icon="pricetag-outline" text={`${money(hourlyRate)}/hr`} />
        </View>
        <View style={styles.profileActions}>
          <Button
            label="Edit listing"
            icon="create-outline"
            onPress={() => router.push('/studio-profile')}
            compact
            style={styles.actionButton}
          />
          <Button
            label="View as client"
            icon="eye-outline"
            variant="ghost"
            onPress={() =>
              router.push({ pathname: '/provider/[id]', params: { id: provider.id } })
            }
            compact
            style={styles.actionButton}
          />
        </View>
      </View>

      <View style={styles.statsCard}>
        <Stat label="Rating" value={provider.rating.toFixed(1)} />
        <View style={styles.statDivider} />
        <Stat label="Reviews" value={String(provider.reviews)} />
        <View style={styles.statDivider} />
        <Stat label={isCompany ? 'Active team' : 'Days open'} value={isCompany ? String(activeTeam) : String(provider.schedule.length)} />
      </View>

      {isCompany ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitle}>
              <AppText variant="section">Your team</AppText>
              <AppText variant="caption">
                {provider.workers.length} total · {activeTeam} taking bookings
              </AppText>
            </View>
            <Button label="Add" icon="add" compact onPress={() => router.push('/worker-form')} />
          </View>

          {provider.workers.length === 0 ? (
            <EmptyState
              icon="people-outline"
              title="No cleaners yet"
              message="Add the cleaners clients can browse and book in your catalogue."
              actionLabel="Add your first cleaner"
              onAction={() => router.push('/worker-form')}
            />
          ) : (
            <View style={styles.teamList}>
              {provider.workers.map((worker) => (
                <TeamRow
                  key={worker.id}
                  worker={worker}
                  onPress={() =>
                    router.push({ pathname: '/worker-form', params: { id: worker.id } })
                  }
                />
              ))}
            </View>
          )}
        </View>
      ) : (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitle}>
              <AppText variant="section">Your catalogue entry</AppText>
              <AppText variant="caption">What clients see when they open your profile</AppText>
            </View>
            <Button
              label="Edit"
              icon="create-outline"
              compact
              variant="secondary"
              onPress={() => router.push('/studio-profile')}
            />
          </View>

          <View style={styles.catalogueCard}>
            <View style={styles.catalogueRow}>
              <Ionicons name="pricetag-outline" size={16} color={colors.primary} />
              <AppText variant="small" tone="soft">
                {money(hourlyRate)} per hour
              </AppText>
            </View>
            <View style={styles.catalogueRow}>
              <Ionicons name="calendar-outline" size={16} color={colors.primary} />
              <AppText variant="small" tone="soft">
                {nextAvailabilityLabel(provider.schedule)} · {scheduleSummary(provider.schedule)}
              </AppText>
            </View>
            <View style={styles.services}>
              {provider.services.map((service) => (
                <View key={service} style={styles.serviceTag}>
                  <AppText variant="caption" tone="soft">
                    {service}
                  </AppText>
                </View>
              ))}
            </View>
          </View>

          <AppText variant="label">Weekly working hours</AppText>
          <ScheduleSummary schedule={provider.schedule} />
          <AppText variant="caption">
            Clients can book any start time that fits inside these hours.
          </AppText>
        </View>
      )}
    </Screen>
  );
}

function TeamRow({ worker, onPress }: { worker: Cleaner; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${worker.name}`}
      style={({ pressed }) => [styles.teamRow, pressed && styles.pressed]}>
      <Avatar
        name={worker.name}
        emoji={worker.avatarEmoji}
        tone={worker.avatarTone}
        uri={worker.avatarUri}
        size={44}
      />
      <View style={styles.teamInfo}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {worker.name}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {flagFor(worker.nationality)} {worker.nationality} · {scheduleSummary(worker.schedule)}
        </AppText>
        <Rating value={worker.rating} reviews={worker.reviews} />
      </View>
      <View style={styles.teamRight}>
        <AppText variant="bodyStrong" tone="primary">
          {money(worker.hourlyRate)}
        </AppText>
        {worker.active ? (
          <AppText variant="caption">per hour</AppText>
        ) : (
          <Chip label="Paused" onPress={onPress} />
        )}
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.muted} />
    </Pressable>
  );
}

function Meta({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={13} color={colors.muted} />
      <AppText variant="caption" numberOfLines={1}>
        {text}
      </AppText>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <AppText style={styles.statValue}>{value}</AppText>
      <AppText variant="caption" style={styles.statLabel}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headingText: {
    gap: spacing.xs,
    flex: 1,
  },
  kindPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryTint,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  kindText: {
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
    ...cardShadow,
  },
  profileTop: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  profileText: {
    flex: 1,
    gap: 3,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profileActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
    color: colors.ink,
  },
  statLabel: {
    fontSize: 11,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.line,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  sectionTitle: {
    flex: 1,
    gap: 2,
  },
  teamList: {
    gap: spacing.sm,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  teamInfo: {
    flex: 1,
    gap: 2,
  },
  teamRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  catalogueCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  catalogueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  services: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  serviceTag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
});
