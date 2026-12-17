import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/lib/theme';

import { AppText } from './AppText';

type Tone = 'error' | 'success' | 'warning' | 'info';

type InlineMessageProps = {
  tone?: Tone;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

const toneStyles: Record<Tone, { background: string; border: string; color: string; icon: string }> = {
  error: {
    background: colors.dangerTint,
    border: '#F0CFC9',
    color: colors.danger,
    icon: 'alert-circle',
  },
  success: {
    background: colors.successTint,
    border: '#CDE5D4',
    color: colors.success,
    icon: 'checkmark-circle',
  },
  warning: {
    background: colors.accentTint,
    border: '#F0DDB8',
    color: '#8A5B10',
    icon: 'warning',
  },
  info: {
    background: colors.primaryTint,
    border: '#C9E1D7',
    color: colors.primary,
    icon: 'information-circle',
  },
};

export function InlineMessage({ tone = 'info', message, actionLabel, onAction }: InlineMessageProps) {
  const palette = toneStyles[tone];

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.container, { backgroundColor: palette.background, borderColor: palette.border }]}>
      <Ionicons name={palette.icon as never} size={18} color={palette.color} style={styles.icon} />
      <AppText variant="small" style={[styles.text, { color: palette.color }]}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8}>
          <AppText variant="label" style={{ color: palette.color }}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
});
