import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/lib/theme';

import { AppText } from './AppText';

type RatingProps = {
  value: number;
  reviews?: number;
  size?: number;
  showNew?: boolean;
};

export function Rating({ value, reviews, size = 13, showNew = false }: RatingProps) {
  if (showNew || reviews === 0) {
    return (
      <View style={styles.row}>
        <Ionicons name="sparkles" size={size} color={colors.primary} />
        <AppText variant="caption" tone="primary" style={styles.label}>
          New to Spruce
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Ionicons name="star" size={size} color={colors.star} />
      <AppText variant="caption" tone="ink" style={styles.value}>
        {value.toFixed(1)}
      </AppText>
      {typeof reviews === 'number' ? (
        <AppText variant="caption">({reviews})</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  value: {
    fontWeight: '700',
  },
  label: {
    fontWeight: '600',
  },
});
