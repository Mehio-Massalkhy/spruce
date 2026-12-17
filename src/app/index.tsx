import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { Screen } from '@/components/ui/Screen';
import { colors, radii, spacing } from '@/lib/theme';

const trustPoints = [
  { icon: 'star' as const, label: '4.8 average rating' },
  { icon: 'shield-checkmark' as const, label: 'Vetted & insured' },
  { icon: 'flash' as const, label: 'Same-week slots' },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const heroHeight = Math.min(330, Math.max(220, height * 0.36));

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.brandRow}>
        <Logo />
        <View style={styles.cityPill}>
          <Ionicons name="location-outline" size={13} color={colors.primary} />
          <AppText variant="caption" tone="primary">
            Beirut
          </AppText>
        </View>
      </View>

      <View style={[styles.hero, { height: heroHeight }]}>
        <Image
          source={require('@/assets/images/hero.jpg')}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.heroBadge}>
          <Ionicons name="sparkles" size={13} color={colors.primary} />
          <AppText variant="caption" tone="primary" style={styles.heroBadgeText}>
            Home care, on your terms
          </AppText>
        </View>
      </View>

      <View style={styles.headline}>
        <AppText variant="display">A spotless home, without the scramble.</AppText>
        <AppText variant="body" tone="soft">
          Book trusted cleaners and housekeeping teams near you — by the hour, on your schedule.
        </AppText>
      </View>

      <View style={styles.actions}>
        <Button
          label="Get started"
          icon="arrow-forward"
          onPress={() => router.push('/login')}
        />
        <Button
          label="I offer cleaning services"
          variant="ghost"
          icon="briefcase-outline"
          onPress={() => router.push({ pathname: '/login', params: { mode: 'independent' } })}
        />
      </View>

      <View style={styles.trust}>
        {trustPoints.map((point) => (
          <View key={point.label} style={styles.trustItem}>
            <Ionicons name={point.icon} size={15} color={colors.accent} />
            <AppText variant="caption" style={styles.trustLabel}>
              {point.label}
            </AppText>
          </View>
        ))}
      </View>

      <AppText variant="caption" style={styles.footnote}>
        Book trusted cleaners in Beirut by the hour. No payment is taken inside the app.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xxl,
    paddingBottom: spacing.xxxl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryTint,
  },
  hero: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    backgroundColor: colors.bgDeep,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    margin: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  heroBadgeText: {
    fontWeight: '600',
  },
  headline: {
    gap: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
  trust: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.lg,
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  trustLabel: {
    textAlign: 'center',
    fontSize: 11.5,
    lineHeight: 15,
  },
  footnote: {
    textAlign: 'center',
    fontSize: 11.5,
  },
});
