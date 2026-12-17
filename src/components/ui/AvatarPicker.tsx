import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { AVATAR_OPTIONS } from '@/lib/options';
import { colors, radii, spacing } from '@/lib/theme';

import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { Button } from './Button';

type AvatarPickerProps = {
  name: string;
  emoji: string;
  tone: number;
  uri?: string;
  onChange: (value: { emoji: string; tone: number; uri?: string }) => void;
};

export function AvatarPicker({ name, emoji, tone, uri, onChange }: AvatarPickerProps) {
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pickPhoto() {
    setError(null);
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setError('Photo library access is needed to choose a profile picture.');
          return;
        }
      }

      setPicking(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      let nextUri = asset.uri;

      try {
        // Resize and compress so the picture fits comfortably in AsyncStorage.
        const prepared = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 480 } }],
          {
            compress: 0.7,
            format: ImageManipulator.SaveFormat.JPEG,
            base64: true,
          },
        );
        if (prepared.base64) {
          nextUri = `data:image/jpeg;base64,${prepared.base64}`;
        } else if (prepared.uri) {
          nextUri = prepared.uri;
        }
      } catch {
        // If resizing is unavailable, keep the picked image rather than failing.
      }

      onChange({ emoji: '', tone: 5, uri: nextUri });
    } catch {
      setError('That photo could not be opened. Try a different image.');
    } finally {
      setPicking(false);
    }
  }

  return (
    <View style={styles.field}>
      <View style={styles.headerRow}>
        <AppText variant="label">Profile picture</AppText>
        {uri ? (
          <Pressable
            onPress={() => onChange({ emoji: '', tone: 5, uri: undefined })}
            accessibilityRole="button"
            accessibilityLabel="Remove profile photo"
            hitSlop={8}>
            <AppText variant="caption" tone="danger">
              Remove photo
            </AppText>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.photoRow}>
        <Avatar
          name={name || 'Your business'}
          emoji={uri ? '' : emoji}
          tone={tone}
          uri={uri}
          size={76}
        />
        <View style={styles.photoActions}>
          <Button
            label={uri ? 'Change photo' : 'Upload photo'}
            icon="image-outline"
            variant="secondary"
            compact
            loading={picking}
            onPress={pickPhoto}
          />
          <AppText variant="caption">JPG or PNG, cropped to a square.</AppText>
        </View>
      </View>

      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}

      <AppText variant="caption">Or pick an illustrated portrait:</AppText>
      <View style={styles.grid}>
        {AVATAR_OPTIONS.map((option) => {
          const selected = !uri && option.emoji === emoji && option.tone === tone;
          return (
            <Pressable
              key={option.label}
              onPress={() => onChange({ emoji: option.emoji, tone: option.tone, uri: undefined })}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.option,
                selected && styles.selected,
                pressed && styles.pressed,
              ]}>
              <Avatar name={name || 'New'} emoji={option.emoji} tone={option.tone} size={44} />
            </Pressable>
          );
        })}
      </View>
      <AppText variant="caption">Clients see this picture on your public profile.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
  },
  photoActions: {
    flex: 1,
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    padding: 4,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  pressed: {
    opacity: 0.8,
  },
});
