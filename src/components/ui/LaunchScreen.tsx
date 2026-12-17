import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/lib/theme';

import { AppText } from './AppText';
import { Logo } from './Logo';

export function LaunchScreen() {
  return (
    <View style={styles.root}>
      <View style={styles.brand}>
        <Logo size="lg" />
        <AppText variant="caption" tone="muted">
          Trusted home cleaning, by the hour.
        </AppText>
      </View>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxxl,
  },
  brand: {
    alignItems: 'center',
    gap: spacing.sm,
  },
});
