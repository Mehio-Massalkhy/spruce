import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useState } from 'react';

import { DISTANCE_FILTER_OPTIONS, PRICE_FILTER_OPTIONS } from '@/lib/options';
import { WEEKDAY_LONG } from '@/lib/schedule';
import { colors, radii, spacing } from '@/lib/theme';
import { WEEKDAYS, type DiscoverFilters, type Weekday } from '@/lib/types';

import { AppText } from './AppText';
import { Button } from './Button';
import { Chip, ChipWrap } from './Chip';

type FilterSheetProps = {
  initial: DiscoverFilters;
  resultCount: number;
  onClose: () => void;
  onApply: (filters: DiscoverFilters) => void;
};

export function FilterSheet({ initial, resultCount, onClose, onApply }: FilterSheetProps) {
  const [maxPrice, setMaxPrice] = useState<number | null>(initial.maxPrice);
  const [maxDistance, setMaxDistance] = useState<number | null>(initial.maxDistance);
  const [day, setDay] = useState<Weekday | null>(initial.day);

  function reset() {
    setMaxPrice(null);
    setMaxDistance(null);
    setDay(null);
  }

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close filters" />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <AppText variant="title">Filters</AppText>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close filters">
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <View style={styles.group}>
              <AppText variant="label">Distance from Achrafieh</AppText>
              <ChipWrap>
                {DISTANCE_FILTER_OPTIONS.map((option) => (
                  <Chip
                    key={option.label}
                    label={option.label}
                    selected={maxDistance === option.value}
                    onPress={() => setMaxDistance(option.value)}
                  />
                ))}
              </ChipWrap>
            </View>

            <View style={styles.group}>
              <AppText variant="label">Hourly rate</AppText>
              <ChipWrap>
                {PRICE_FILTER_OPTIONS.map((option) => (
                  <Chip
                    key={option.label}
                    label={option.label}
                    selected={maxPrice === option.value}
                    onPress={() => setMaxPrice(option.value)}
                  />
                ))}
              </ChipWrap>
            </View>

            <View style={styles.group}>
              <AppText variant="label">Available on</AppText>
              <ChipWrap>
                <Chip label="Any day" selected={day === null} onPress={() => setDay(null)} />
                {WEEKDAYS.map((weekday) => (
                  <Chip
                    key={weekday}
                    label={WEEKDAY_LONG[weekday]}
                    selected={day === weekday}
                    onPress={() => setDay(weekday)}
                  />
                ))}
              </ChipWrap>
            </View>
          </ScrollView>

          <View style={styles.actions}>
            <Button label="Reset" variant="ghost" onPress={reset} compact style={styles.reset} />
            <Button
              label={`Show ${resultCount} ${resultCount === 1 ? 'result' : 'results'}`}
              onPress={() => onApply({ ...initial, maxPrice, maxDistance, day })}
              compact
              style={styles.apply}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    maxHeight: '88%',
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.lineStrong,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
  },
  body: {
    gap: spacing.xl,
    paddingBottom: spacing.xl,
  },
  group: {
    gap: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  reset: {
    flex: 1,
  },
  apply: {
    flex: 2,
  },
});
