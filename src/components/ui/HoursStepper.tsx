import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatHours, money } from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';

import { AppText } from './AppText';

type HoursStepperProps = {
  value: number;
  onChange: (hours: number) => void;
  hourlyRate: number;
  min?: number;
  max?: number;
};

export function HoursStepper({ value, onChange, hourlyRate, min = 2, max = 8 }: HoursStepperProps) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        accessibilityRole="button"
        accessibilityLabel="Decrease hours"
        style={({ pressed }) => [
          styles.button,
          value <= min && styles.disabled,
          pressed && value > min && styles.pressed,
        ]}>
        <Ionicons name="remove" size={20} color={colors.primary} />
      </Pressable>

      <View style={styles.center}>
        <AppText variant="title">{formatHours(value)}</AppText>
        <AppText variant="caption">
          {money(hourlyRate)}/hr · {money(hourlyRate * value)} of cleaning
        </AppText>
      </View>

      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        accessibilityRole="button"
        accessibilityLabel="Increase hours"
        style={({ pressed }) => [
          styles.button,
          value >= max && styles.disabled,
          pressed && value < max && styles.pressed,
        ]}>
        <Ionicons name="add" size={20} color={colors.primary} />
      </Pressable>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.35,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
});
