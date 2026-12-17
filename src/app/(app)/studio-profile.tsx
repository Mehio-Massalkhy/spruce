import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AvatarPicker } from '@/components/ui/AvatarPicker';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { InlineMessage } from '@/components/ui/InlineMessage';
import { NationalityPicker, ServicePicker } from '@/components/ui/Selectors';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScheduleEditor } from '@/components/ui/ScheduleEditor';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/context/AppContext';
import { colors, radii, spacing } from '@/lib/theme';
import type { Provider } from '@/lib/types';
import { fieldErrors, providerProfileSchema } from '@/lib/validation';

export default function StudioProfileScreen() {
  const router = useRouter();
  const { session, catalog } = useApp();
  const provider = catalog.find((item) => item.id === session?.providerId) ?? null;

  if (session?.role !== 'provider' || !provider) {
    return (
      <Screen>
        <ScreenHeader title="Your listing" />
        <EmptyState
          icon="briefcase-outline"
          title="No provider listing"
          message="Sign in with a provider account to edit a listing."
          actionLabel="Open account"
          onAction={() => router.replace('/account')}
        />
      </Screen>
    );
  }

  return <ProfileForm provider={provider} />;
}

function ProfileForm({ provider }: { provider: Provider }) {
  const router = useRouter();
  const { updateProvider } = useApp();
  const { show } = useToast();

  const [name, setName] = useState(provider.name);
  const [tagline, setTagline] = useState(provider.tagline);
  const [city, setCity] = useState(provider.city);
  const [nationality, setNationality] = useState(provider.nationality);
  const [rate, setRate] = useState(String(provider.hourlyRate));
  const [bio, setBio] = useState(provider.bio);
  const [services, setServices] = useState<string[]>(provider.services);
  const [schedule, setSchedule] = useState(provider.schedule);
  const [avatarEmoji, setAvatarEmoji] = useState(provider.avatarEmoji);
  const [avatarTone, setAvatarTone] = useState(provider.avatarTone);
  const [avatarUri, setAvatarUri] = useState(provider.avatarUri);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isIndependent = provider.kind === 'independent';

  async function handleSave() {
    const schema = providerProfileSchema(provider.kind);
    const result = schema.safeParse({
      name,
      tagline,
      city,
      nationality,
      hourlyRate: rate,
      bio,
      services,
      schedule,
      avatarEmoji,
      avatarTone,
      avatarUri,
    });

    if (!result.success) {
      setErrors(fieldErrors(result.error));
      setFormError('Please fix the highlighted fields before saving.');
      return;
    }

    setErrors({});
    setFormError(null);
    setSaving(true);
    try {
      await updateProvider(provider.id, {
        ...result.data,
        hourlyRate: Number(result.data.hourlyRate),
      });
      show('Listing updated');
      router.back();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Your listing could not be saved. Try again.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen
      contentStyle={styles.content}
      footer={<Button label="Save changes" icon="checkmark" onPress={handleSave} loading={saving} />}>
      <ScreenHeader title={isIndependent ? 'Your listing' : 'Company listing'} />

      <AvatarPicker
        name={name}
        emoji={avatarEmoji}
        tone={avatarTone}
        uri={avatarUri}
        onChange={(next) => {
          setAvatarEmoji(next.emoji);
          setAvatarTone(next.tone);
          setAvatarUri(next.uri);
        }}
      />

      <TextField
        label={isIndependent ? 'Your name' : 'Company name'}
        value={name}
        onChangeText={setName}
        error={errors.name}
        placeholder="The name clients will see"
      />

      <TextField
        label="Tagline"
        value={tagline}
        onChangeText={setTagline}
        error={errors.tagline}
        placeholder="One line about what makes your service different"
        maxLength={70}
      />

      <View style={styles.row}>
        <TextField
          label="Area covered"
          value={city}
          onChangeText={setCity}
          error={errors.city}
          placeholder="e.g. Hamra"
          style={styles.rowItem}
        />
        <TextField
          label="Hourly rate ($)"
          value={rate}
          onChangeText={setRate}
          error={errors.hourlyRate}
          keyboardType="decimal-pad"
          placeholder="18"
          style={styles.rowItem}
        />
      </View>

      <NationalityPicker
        value={nationality}
        onChange={setNationality}
        error={errors.nationality}
        label="Nationality"
      />

      <ServicePicker value={services} onChange={setServices} error={errors.services} />

      <TextField
        label="About your service"
        value={bio}
        onChangeText={setBio}
        error={errors.bio}
        multiline
        maxLength={400}
        hint={`${bio.length}/400 characters`}
      />

      {isIndependent ? (
        <View style={styles.scheduleBlock}>
          <AppText variant="label">Your working hours</AppText>
          <AppText variant="caption">
            Toggle the days you work and set start and finish times. Clients can only book inside
            these windows.
          </AppText>
          <ScheduleEditor value={schedule} onChange={setSchedule} error={errors.schedule} />
        </View>
      ) : (
        <InlineMessage
          tone="info"
          message="Your team members set their own working hours. Add or edit them from the Studio tab."
        />
      )}

      {formError ? <InlineMessage tone="error" message={formError} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rowItem: {
    flex: 1,
  },
  scheduleBlock: {
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
  },
});
