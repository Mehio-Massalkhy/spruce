import { StyleSheet, Switch, TextInput, View, type TextStyle } from 'react-native';
import { Platform } from 'react-native';

import { WEEKDAY_LONG } from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';
import { WEEKDAYS, type ScheduleBlock, type Weekday } from '@/lib/types';

import { AppText } from './AppText';

type ScheduleEditorProps = {
  value: ScheduleBlock[];
  onChange: (schedule: ScheduleBlock[]) => void;
  error?: string;
};

function sortByWeek(schedule: ScheduleBlock[]): ScheduleBlock[] {
  return [...schedule].sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day));
}

const webInputStyle =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : undefined;

function TimeInput({
  value,
  onChangeText,
  accessibilityLabel,
}: {
  value: string;
  onChangeText: (value: string) => void;
  accessibilityLabel: string;
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="09:00"
      placeholderTextColor={colors.muted}
      maxLength={5}
      keyboardType="numbers-and-punctuation"
      autoCapitalize="none"
      autoCorrect={false}
      accessibilityLabel={accessibilityLabel}
      style={[styles.timeInput, webInputStyle]}
    />
  );
}

export function ScheduleEditor({ value, onChange, error }: ScheduleEditorProps) {
  function toggleDay(day: Weekday) {
    const existing = value.find((block) => block.day === day);
    if (existing) {
      onChange(value.filter((block) => block.day !== day));
    } else {
      onChange(sortByWeek([...value, { day, start: '09:00', end: '17:00' }]));
    }
  }

  function updateDay(day: Weekday, patch: Partial<ScheduleBlock>) {
    onChange(sortByWeek(value.map((block) => (block.day === day ? { ...block, ...patch } : block))));
  }

  return (
    <View style={styles.card}>
      {WEEKDAYS.map((day) => {
        const block = value.find((item) => item.day === day);
        return (
          <View key={day} style={styles.row}>
            <View style={styles.dayRow}>
              <AppText variant="label" style={styles.dayLabel}>
                {WEEKDAY_LONG[day]}
              </AppText>
              <Switch
                value={Boolean(block)}
                onValueChange={() => toggleDay(day)}
                trackColor={{ false: colors.line, true: colors.primaryTint }}
                thumbColor={block ? colors.primary : colors.surface}
                accessibilityLabel={`Work on ${WEEKDAY_LONG[day]}`}
              />
            </View>
            {block ? (
              <View style={styles.timeRow}>
                <TimeInput
                  value={block.start}
                  onChangeText={(next) => updateDay(day, { start: next })}
                  accessibilityLabel={`${WEEKDAY_LONG[day]} start time`}
                />
                <AppText variant="caption">to</AppText>
                <TimeInput
                  value={block.end}
                  onChangeText={(next) => updateDay(day, { end: next })}
                  accessibilityLabel={`${WEEKDAY_LONG[day]} finish time`}
                />
                <AppText variant="caption" style={styles.hint}>
                  Use 24-hour time
                </AppText>
              </View>
            ) : (
              <AppText variant="caption">Not working</AppText>
            )}
          </View>
        );
      })}
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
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
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: spacing.sm,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayLabel: {
    fontSize: 14,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  timeInput: {
    width: 78,
    minHeight: 40,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.ink,
    textAlign: 'center',
  },
  hint: {
    marginLeft: 'auto',
  },
});
