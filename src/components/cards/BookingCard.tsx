import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { isPastBooking } from '@/lib/booking';
import {
  formatHours,
  formatTimeRange,
  MONTHS_SHORT,
  money,
  parseISODate,
} from '@/lib/schedule';
import { cardShadow, colors, radii, spacing } from '@/lib/theme';
import { WEEKDAYS, type Booking } from '@/lib/types';

import { AppText } from '../ui/AppText';

type BookingCardProps = {
  booking: Booking;
  onPress: () => void;
};

export function BookingCard({ booking, onPress }: BookingCardProps) {
  const date = parseISODate(booking.date);
  const weekday = WEEKDAYS[(date.getDay() + 6) % 7];
  const past = isPastBooking(booking);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Booking with ${booking.cleanerName} on ${booking.date} at ${booking.startTime}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={[styles.dateTile, past && styles.pastTile]}>
        <AppText variant="micro" style={styles.tileLabel}>
          {weekday}
        </AppText>
        <AppText style={[styles.tileDay, past && styles.pastText]}>{date.getDate()}</AppText>
        <AppText variant="micro" style={styles.tileLabel}>
          {MONTHS_SHORT[date.getMonth()]}
        </AppText>
      </View>

      <View style={styles.info}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {booking.cleanerName}
        </AppText>
        <AppText variant="caption">
          {formatTimeRange(booking.startTime, booking.hours)} · {formatHours(booking.hours)}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {booking.providerName}
        </AppText>
        {past ? (
          <View style={styles.completed}>
            <AppText variant="micro" tone="muted" style={styles.completedText}>
              Completed
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.right}>
        <AppText variant="bodyStrong">{money(booking.total)}</AppText>
        <Ionicons name="chevron-forward" size={16} color={colors.muted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    ...cardShadow,
  },
  pressed: {
    opacity: 0.88,
  },
  dateTile: {
    width: 58,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    gap: 1,
  },
  pastTile: {
    backgroundColor: colors.surfaceAlt,
  },
  tileLabel: {
    fontSize: 10,
    letterSpacing: 0.6,
  },
  tileDay: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '800',
    color: colors.primary,
  },
  pastText: {
    color: colors.inkSoft,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  completed: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginTop: 2,
  },
  completedText: {
    fontSize: 9,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
});
