import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Screen } from '@/components/ui/Screen';
import { useApp } from '@/context/AppContext';
import { providerMinRate } from '@/lib/lookup';
import { flagFor, HOME_AREA } from '@/lib/options';
import { money, toISODate } from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function AccountScreen() {
  const router = useRouter();
  const { session, bookings, catalog, logout } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isProvider = session?.role === 'provider';
  const provider = catalog.find((item) => item.id === session?.providerId);
  const displayName = isProvider ? (provider?.name ?? session?.name ?? 'Provider') : (session?.name ?? 'Guest');
  const providerKind = provider?.kind ?? session?.providerKind;
  const providerTypeLabel =
    providerKind === 'company' ? 'Cleaning company' : 'Independent cleaner';

  const todayISO = toISODate(new Date());
  const upcoming = bookings.filter((booking) => booking.date >= todayISO);
  const hoursBooked = upcoming.reduce((total, booking) => total + booking.hours, 0);
  const teamSize = provider?.workers.filter((worker) => worker.active).length ?? 0;

  async function handleSignOut() {
    setSigningOut(true);
    await logout();
    setSigningOut(false);
    setConfirmOpen(false);
    router.replace('/');
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.heading}>
        <AppText variant="micro">Signed in as</AppText>
        <AppText variant="displaySmall">Account</AppText>
      </View>

      <View style={styles.profileCard}>
        <Avatar
          name={displayName}
          emoji={provider?.avatarEmoji}
          tone={provider?.avatarTone ?? 4}
          uri={provider?.avatarUri}
          size={64}
          verified={provider?.verified}
        />
        <View style={styles.profileInfo}>
          <AppText variant="title" numberOfLines={1}>
            {displayName}
          </AppText>
          <AppText variant="caption" numberOfLines={1}>
            {session?.email ?? 'Not signed in'}
          </AppText>
          <View style={styles.roleRow}>
            <View style={styles.rolePill}>
              <Ionicons
                name={
                  isProvider
                    ? providerKind === 'company'
                      ? 'business-outline'
                      : 'person-outline'
                    : 'person-outline'
                }
                size={12}
                color={colors.primary}
              />
              <AppText variant="caption" tone="primary" style={styles.roleText}>
                {isProvider ? providerTypeLabel : 'Customer'}
              </AppText>
            </View>
            {provider ? (
              <AppText variant="caption">
                {flagFor(provider.nationality)} {provider.nationality}
              </AppText>
            ) : null}
          </View>
        </View>
      </View>

      {isProvider && provider ? (
        <>
          <View style={styles.statsCard}>
            <Stat icon="star-outline" label="Rating" value={provider.rating.toFixed(1)} />
            <Stat icon="chatbubble-outline" label="Reviews" value={String(provider.reviews)} />
            <Stat icon="people-outline" label="Team" value={String(teamSize)} />
          </View>
          <Button
            label="View your public listing"
            icon="eye-outline"
            variant="secondary"
            onPress={() =>
              router.push({ pathname: '/provider/[id]', params: { id: provider.id } })
            }
          />
        </>
      ) : (
        <View style={styles.statsCard}>
          <Stat icon="calendar-outline" label="Upcoming" value={String(upcoming.length)} />
          <Stat icon="time-outline" label="Hours booked" value={String(hoursBooked)} />
          <Stat icon="location-outline" label="Nearby pros" value={String(catalog.length)} />
        </View>
      )}

      <View style={styles.card}>
        <AppText variant="section">Details</AppText>
        <InfoRow label="Email" value={session?.email ?? '—'} />
        <InfoRow label="Account type" value={isProvider ? providerTypeLabel : 'Customer'} />
        <InfoRow label="Home area" value={provider?.city ?? HOME_AREA} />
        {provider ? (
          <InfoRow
            label="Hourly rate"
            value={`${money(provider.kind === 'company' ? providerMinRate(provider) : provider.hourlyRate)}/hr`}
          />
        ) : null}
      </View>

      <Button
        label="Sign out"
        variant="danger"
        icon="log-out-outline"
        onPress={() => setConfirmOpen(true)}
      />

      <AppText variant="caption" style={styles.version}>
        Spruce · Student project · v1.0
      </AppText>

      <ConfirmDialog
        visible={confirmOpen}
        title="Sign out of Spruce?"
        message="You'll return to the welcome screen."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        destructive={false}
        loading={signingOut}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleSignOut}
      />
    </Screen>
  );
}

function Stat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={16} color={colors.primary} />
      <AppText style={styles.statValue}>{value}</AppText>
      <AppText variant="caption" style={styles.statLabel}>
        {label}
      </AppText>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <AppText variant="small" tone="muted">
        {label}
      </AppText>
      <AppText variant="small" tone="ink" style={styles.infoValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  heading: {
    gap: spacing.xs,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryTint,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  roleText: {
    fontWeight: '600',
    fontSize: 11,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: spacing.lg,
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
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
  infoValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    fontSize: 11,
  },
});
