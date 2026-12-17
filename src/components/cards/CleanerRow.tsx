import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { flagFor } from '@/lib/options';
import { money, scheduleSummary } from '@/lib/schedule';
import { cardShadow, colors, radii, spacing } from '@/lib/theme';
import type { Cleaner } from '@/lib/types';

import { AppText } from '../ui/AppText';
import { Avatar } from '../ui/Avatar';
import { Rating } from '../ui/Rating';

type CleanerRowProps = {
  cleaner: Cleaner;
  onPress: () => void;
};

export function CleanerRow({ cleaner, onPress }: CleanerRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${cleaner.name}, ${money(cleaner.hourlyRate)} per hour`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Avatar
        name={cleaner.name}
        emoji={cleaner.avatarEmoji}
        tone={cleaner.avatarTone}
        uri={cleaner.avatarUri}
        size={46}
      />
      <View style={styles.info}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {cleaner.name}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {flagFor(cleaner.nationality)} {cleaner.nationality} · {scheduleSummary(cleaner.schedule)}
        </AppText>
        <Rating value={cleaner.rating} reviews={cleaner.reviews} />
      </View>
      <View style={styles.rate}>
        <AppText variant="bodyStrong" tone="primary">
          {money(cleaner.hourlyRate)}
        </AppText>
        <AppText variant="caption">per hour</AppText>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    ...cardShadow,
  },
  pressed: {
    opacity: 0.88,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  rate: {
    alignItems: 'flex-end',
  },
});
