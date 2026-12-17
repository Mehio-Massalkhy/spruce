import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { providerMinRate, providerSchedule } from '@/lib/lookup';
import { flagFor } from '@/lib/options';
import { money, nextAvailabilityLabel } from '@/lib/schedule';
import { cardShadow, colors, radii, spacing } from '@/lib/theme';
import type { Provider } from '@/lib/types';

import { AppText } from '../ui/AppText';
import { Avatar } from '../ui/Avatar';
import { Rating } from '../ui/Rating';

type ProviderCardProps = {
  provider: Provider;
  onPress: () => void;
};

export function ProviderCard({ provider, onPress }: ProviderCardProps) {
  const price = providerMinRate(provider);
  const activeCleaners = provider.workers.filter((worker) => worker.active).length;
  const subtitle =
    provider.kind === 'company'
      ? `Company · ${activeCleaners} ${activeCleaners === 1 ? 'cleaner' : 'cleaners'} · ${provider.distanceKm.toFixed(1)} km`
      : `Independent · ${flagFor(provider.nationality)} ${provider.nationality} · ${provider.distanceKm.toFixed(1)} km`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${provider.name}, rated ${provider.rating.toFixed(1)} from ${provider.reviews} reviews, from ${money(price)} per hour`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.top}>
        <Avatar
          name={provider.name}
          emoji={provider.avatarEmoji}
          tone={provider.avatarTone}
          uri={provider.avatarUri}
          size={54}
          verified={provider.verified}
        />
        <View style={styles.identity}>
          <AppText variant="section" numberOfLines={1}>
            {provider.name}
          </AppText>
          <AppText variant="caption" numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>
        <Rating value={provider.rating} reviews={provider.reviews} />
      </View>

      <View style={styles.tags}>
        {provider.services.slice(0, 2).map((service) => (
          <View key={service} style={styles.tag}>
            <AppText variant="caption" tone="soft">
              {service}
            </AppText>
          </View>
        ))}
        {provider.services.length > 2 ? (
          <AppText variant="caption">+{provider.services.length - 2}</AppText>
        ) : null}
      </View>

      <View style={styles.footer}>
        <AppText variant="bodyStrong" tone="primary">
          from {money(price)}
          <AppText variant="caption"> /hr</AppText>
        </AppText>
        <View style={styles.availability}>
          <Ionicons name="calendar-outline" size={13} color={colors.primary} />
          <AppText variant="caption" tone="primary" numberOfLines={1}>
            {nextAvailabilityLabel(providerSchedule(provider))}
          </AppText>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
    ...cardShadow,
  },
  pressed: {
    opacity: 0.88,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  tags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
  },
  availability: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
});
