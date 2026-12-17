import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { avatarTones, colors } from '@/lib/theme';

type AvatarProps = {
  name: string;
  emoji?: string;
  tone?: number;
  /** Uploaded photo; when set it replaces the emoji or initials. */
  uri?: string;
  size?: number;
  verified?: boolean;
  ring?: boolean;
};

export function Avatar({
  name,
  emoji = '',
  tone = 0,
  uri = '',
  size = 56,
  verified = false,
  ring = false,
}: AvatarProps) {
  const palette = avatarTones[Math.abs(tone) % avatarTones.length];
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || '?';

  return (
    <View
      style={[
        styles.root,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.bg,
        },
        ring && { borderWidth: 3, borderColor: colors.white },
      ]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          contentFit="cover"
          transition={120}
          accessibilityIgnoresInvertColors
        />
      ) : emoji ? (
        <Text style={{ fontSize: size * 0.46 }}>{emoji}</Text>
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.32, color: palette.fg }]}>
          {initials}
        </Text>
      )}
      {verified ? (
        <View
          style={[
            styles.badge,
            {
              width: Math.max(17, size * 0.32),
              height: Math.max(17, size * 0.32),
              borderRadius: size,
            },
          ]}>
          <Ionicons name="checkmark" size={Math.max(9, size * 0.17)} color={colors.white} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  badge: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
});
