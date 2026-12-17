import { ScrollView, StyleSheet, View } from 'react-native';

import { flagFor, NATIONALITIES, SERVICE_OPTIONS } from '@/lib/options';
import { spacing } from '@/lib/theme';

import { AppText } from './AppText';
import { Chip } from './Chip';

type ServicePickerProps = {
  value: string[];
  onChange: (services: string[]) => void;
  error?: string;
};

export function ServicePicker({ value, onChange, error }: ServicePickerProps) {
  function toggle(service: string) {
    onChange(
      value.includes(service) ? value.filter((item) => item !== service) : [...value, service],
    );
  }

  return (
    <View style={styles.field}>
      <AppText variant="label">Services offered</AppText>
      <View style={styles.wrap}>
        {SERVICE_OPTIONS.map((service) => (
          <Chip
            key={service}
            label={service}
            selected={value.includes(service)}
            onPress={() => toggle(service)}
          />
        ))}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

type NationalityPickerProps = {
  value: string;
  onChange: (nationality: string) => void;
  error?: string;
  label?: string;
};

export function NationalityPicker({
  value,
  onChange,
  error,
  label = 'Nationality',
}: NationalityPickerProps) {
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollRow}>
        {NATIONALITIES.map((nationality) => (
          <Chip
            key={nationality}
            label={`${flagFor(nationality)} ${nationality}`}
            selected={value === nationality}
            onPress={() => onChange(nationality)}
          />
        ))}
      </ScrollView>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  scrollRow: {
    gap: spacing.sm,
    paddingVertical: 2,
    paddingRight: spacing.lg,
  },
});
