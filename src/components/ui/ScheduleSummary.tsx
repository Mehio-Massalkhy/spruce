import { StyleSheet, View } from 'react-native';

import { WEEKDAYS, type ScheduleBlock } from '@/lib/types';
import { colors, radii, spacing } from '@/lib/theme';
import { WEEKDAY_LONG } from '@/lib/schedule';

import { AppText } from './AppText';

type ScheduleSummaryProps = {
  schedule: ScheduleBlock[];
};

export function ScheduleSummary({ schedule }: ScheduleSummaryProps) {
  return (
    <View style={styles.card}>
      {WEEKDAYS.map((day, index) => {
        const block = schedule.find((item) => item.day === day);
        return (
          <View key={day} style={[styles.row, index === WEEKDAYS.length - 1 && styles.lastRow]}>
            <AppText variant="small" tone={block ? 'ink' : 'muted'} style={styles.day}>
              {WEEKDAY_LONG[day]}
            </AppText>
            <AppText variant="small" tone={block ? 'soft' : 'muted'}>
              {block ? `${block.start} – ${block.end}` : 'Day off'}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  day: {
    fontWeight: '600',
  },
});
