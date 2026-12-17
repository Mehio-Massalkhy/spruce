import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  buildMonthGrid,
  formatDateLong,
  formatMonthYear,
  isAvailableOn,
  parseISODate,
  startOfDay,
  toISODate,
} from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';
import type { ScheduleBlock } from '@/lib/types';
import { useState } from 'react';

import { AppText } from './AppText';

type AvailabilityCalendarProps = {
  schedule: ScheduleBlock[];
  selectedDate: string | null;
  onSelectDate: (isoDate: string) => void;
};

const MAX_DAYS_AHEAD = 90;
const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function AvailabilityCalendar({
  schedule,
  selectedDate,
  onSelectDate,
}: AvailabilityCalendarProps) {
  const today = startOfDay(new Date());
  const todayIso = toISODate(today);
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + MAX_DAYS_AHEAD);
  const maxIso = toISODate(maxDate);

  const initialDate = selectedDate ? parseISODate(selectedDate) : today;
  const [view, setView] = useState({
    year: initialDate.getFullYear(),
    month: initialDate.getMonth(),
  });

  const cells = buildMonthGrid(view.year, view.month);
  const weeks: (Date | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  const canGoBack =
    view.year > today.getFullYear() ||
    (view.year === today.getFullYear() && view.month > today.getMonth());
  const canGoForward =
    view.year < maxDate.getFullYear() ||
    (view.year === maxDate.getFullYear() && view.month < maxDate.getMonth());

  function shiftMonth(delta: number) {
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          onPress={() => shiftMonth(-1)}
          disabled={!canGoBack}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          style={[styles.navButton, !canGoBack && styles.navDisabled]}>
          <Ionicons name="chevron-back" size={17} color={colors.ink} />
        </Pressable>
        <AppText variant="bodyStrong">{formatMonthYear(view.year, view.month)}</AppText>
        <Pressable
          onPress={() => shiftMonth(1)}
          disabled={!canGoForward}
          accessibilityRole="button"
          accessibilityLabel="Next month"
          style={[styles.navButton, !canGoForward && styles.navDisabled]}>
          <Ionicons name="chevron-forward" size={17} color={colors.ink} />
        </Pressable>
      </View>

      <View style={styles.weekHeader}>
        {WEEK_LABELS.map((label, index) => (
          <AppText key={`${label}-${index}`} variant="micro" style={styles.weekLabel}>
            {label}
          </AppText>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.week}>
            {week.map((date, dayIndex) => {
              if (!date) return <View key={dayIndex} style={styles.day} />;

              const iso = toISODate(date);
              const available = isAvailableOn(schedule, date);
              const disabled = iso < todayIso || iso > maxIso || !available;
              const selected = iso === selectedDate;
              const isToday = iso === todayIso;

              return (
                <Pressable
                  key={iso}
                  disabled={disabled}
                  onPress={() => onSelectDate(iso)}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatDateLong(iso)}${available ? ', available' : ', unavailable'}`}
                  accessibilityState={{ selected, disabled }}
                  style={[
                    styles.day,
                    available && iso >= todayIso && styles.dayAvailable,
                    isToday && styles.dayToday,
                    selected && styles.daySelected,
                    disabled && styles.dayDisabled,
                  ]}>
                  <AppText
                    variant="small"
                    style={[
                      styles.dayText,
                      available && !disabled && styles.dayTextAvailable,
                      selected && styles.dayTextSelected,
                      disabled && styles.dayTextDisabled,
                    ]}>
                    {date.getDate()}
                  </AppText>
                  {available && iso >= todayIso ? (
                    <View style={[styles.dot, selected && styles.dotSelected]} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendDot} />
        <AppText variant="caption">Available working day · bookings open 90 days ahead</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
  },
  navButton: {
    width: 34,
    height: 34,
    borderRadius: radii.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  navDisabled: {
    opacity: 0.35,
  },
  weekHeader: {
    flexDirection: 'row',
    paddingVertical: spacing.xs,
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10,
  },
  grid: {
    gap: 2,
  },
  week: {
    flexDirection: 'row',
    gap: 2,
  },
  day: {
    flex: 1,
    height: 42,
    marginHorizontal: 1,
    borderRadius: radii.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayAvailable: {
    backgroundColor: colors.primaryTint,
  },
  dayToday: {
    borderColor: colors.primary,
  },
  daySelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayDisabled: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  dayTextAvailable: {
    color: colors.ink,
  },
  dayTextSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  dayTextDisabled: {
    color: '#B9C0BA',
    fontWeight: '500',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  dotSelected: {
    backgroundColor: colors.white,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryTint,
    borderWidth: 1,
    borderColor: colors.primary,
  },
});
