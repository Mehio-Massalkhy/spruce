import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { colors, fonts, spacing } from '@/lib/theme';

import { AppText } from './AppText';

type LogoProps = {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  tone?: 'ink' | 'white';
};

const markSizes = { sm: 28, md: 34, lg: 46 } as const;

export function Logo({ size = 'md', showWordmark = true, tone = 'ink' }: LogoProps) {
  const dimension = markSizes[size];

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.mark,
          { width: dimension, height: dimension, borderRadius: dimension * 0.32 },
        ]}>
        <Ionicons name="sparkles" size={dimension * 0.52} color={colors.white} />
      </View>
      {showWordmark ? (
        <AppText
          style={[
            styles.wordmark,
            { fontSize: dimension * 0.66, color: tone === 'white' ? colors.white : colors.ink },
          ]}>
          Spruce
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  mark: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: fonts.serif,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
});
