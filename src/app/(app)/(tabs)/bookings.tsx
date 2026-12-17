import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BookingCard } from '@/components/cards/BookingCard';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { useApp } from '@/context/AppContext';
import { formatHours, toISODate } from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';

type TabKey = 'upcoming' | 'past';

export default function BookingsScreen() {
  const router = useRouter();
  const { bookings } = useApp();
  const [tab, setTab] = useState<TabKey>('upcoming');

  const todayISO = toISODate(new Date());
  const upcoming = bookings
    .filter((booking) => booking.date >= todayISO)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  const past = bookings
    .filter((booking) => booking.date < todayISO)
    .sort((a, b) => b.date.localeCompare(a.date));

  const shown = tab === 'upcoming' ? upcoming : past;
  const upcomingHours = upcoming.reduce((total, booking) => total + booking.hours, 0);

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.heading}>
        <AppText variant="micro">Your schedule</AppText>
        <AppText variant="displaySmall">Your bookings</AppText>
        <AppText variant="small" tone="soft">
          {upcoming.length === 0
            ? 'No cleans booked yet — your next spotless home is a tap away.'
            : `${upcoming.length} upcoming ${upcoming.length === 1 ? 'clean' : 'cleans'} · ${formatHours(upcomingHours)} booked`}
        </AppText>
      </View>

      <View style={styles.segment}>
        {(['upcoming', 'past'] as TabKey[]).map((key) => {
          const active = tab === key;
          return (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.segmentItem, active && styles.segmentActive]}>
              <AppText
                variant="label"
                style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                {key === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {shown.length === 0 ? (
        tab === 'upcoming' ? (
          <EmptyState
            icon="calendar-outline"
            title="No cleans booked yet"
            message="Browse vetted cleaners near you, pick a day and book by the hour."
            actionLabel="Find a cleaner"
            onAction={() => router.push('/discover')}
          />
        ) : (
          <EmptyState
            icon="time-outline"
            title="Nothing in your history"
            message="Cleans move here automatically once their date has passed."
            actionLabel="Browse cleaners"
            onAction={() => router.push('/discover')}
          />
        )
      ) : (
        <View style={styles.list}>
          {shown.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onPress={() =>
                router.push({ pathname: '/booking/[id]', params: { id: booking.id } })
              }
            />
          ))}
        </View>
      )}

      <View style={styles.note}>
        <AppText variant="caption">
          Tap a booking to change the time, update the address or cancel it.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  heading: {
    gap: spacing.xs,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentLabel: {
    fontSize: 12.5,
    color: colors.inkSoft,
  },
  segmentLabelActive: {
    color: colors.white,
  },
  list: {
    gap: spacing.md,
  },
  note: {
    paddingTop: spacing.sm,
  },
});
