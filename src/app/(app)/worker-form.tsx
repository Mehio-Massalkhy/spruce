import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AvatarPicker } from '@/components/ui/AvatarPicker';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { InlineMessage } from '@/components/ui/InlineMessage';
import { NationalityPicker, ServicePicker } from '@/components/ui/Selectors';
import { ScheduleEditor } from '@/components/ui/ScheduleEditor';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/context/AppContext';
import { colors, radii, spacing } from '@/lib/theme';
import type { Cleaner, Provider } from '@/lib/types';
import { fieldErrors, workerSchema } from '@/lib/validation';

export default function WorkerFormScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { session, catalog } = useApp();
  const provider = catalog.find((item) => item.id === session?.providerId) ?? null;
  const worker = params.id ? provider?.workers.find((item) => item.id === params.id) : undefined;

  if (session?.role !== 'provider' || !provider || provider.kind !== 'company') {
    return (
      <Screen>
        <ScreenHeader title="Team member" />
        <EmptyState
          icon="people-outline"
          title="Company accounts only"
          message="Team catalogues are managed by cleaning company accounts."
          actionLabel="Back to studio"
          onAction={() => router.replace('/studio')}
        />
      </Screen>
    );
  }

  return <WorkerForm provider={provider} worker={worker} />;
}

function WorkerForm({ provider, worker }: { provider: Provider; worker?: Cleaner }) {
  const router = useRouter();
  const { addWorker, updateWorker, deleteWorker } = useApp();
  const { show } = useToast();

  const [name, setName] = useState(worker?.name ?? '');
  const [nationality, setNationality] = useState(worker?.nationality ?? '');
  const [rate, setRate] = useState(worker ? String(worker.hourlyRate) : '');
  const [bio, setBio] = useState(worker?.bio ?? '');
  const [services, setServices] = useState<string[]>(worker?.services ?? []);
  const [schedule, setSchedule] = useState(worker?.schedule ?? []);
  const [active, setActive] = useState(worker?.active ?? true);
  const [avatarEmoji, setAvatarEmoji] = useState(worker?.avatarEmoji ?? '👩🏽');
  const [avatarTone, setAvatarTone] = useState(worker?.avatarTone ?? 4);
  const [avatarUri, setAvatarUri] = useState(worker?.avatarUri);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave() {
    const result = workerSchema.safeParse({
      name,
      nationality,
      hourlyRate: rate,
      bio,
      services,
      schedule,
      active,
    });

    if (!result.success) {
      setErrors(fieldErrors(result.error));
      setFormError('Please fix the highlighted fields before saving.');
      return;
    }

    setErrors({});
    setFormError(null);
    setSaving(true);
    const payload = {
      ...result.data,
      hourlyRate: Number(result.data.hourlyRate),
      avatarEmoji,
      avatarTone,
      avatarUri,
    };

    try {
      if (worker) {
        await updateWorker(provider.id, worker.id, payload);
        show('Team member updated');
      } else {
        await addWorker(provider.id, payload);
        show('Team member added');
      }
      router.back();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'The team member could not be saved.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!worker) return;
    setDeleting(true);
    try {
      await deleteWorker(provider.id, worker.id);
      setConfirmOpen(false);
      show('Team member removed');
      router.back();
    } catch (error) {
      setConfirmOpen(false);
      setFormError(
        error instanceof Error ? error.message : 'The team member could not be removed.',
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Screen
      contentStyle={styles.content}
      footer={<Button label={worker ? 'Save changes' : 'Add to team'} icon="checkmark" onPress={handleSave} loading={saving} />}>
      <ScreenHeader title={worker ? 'Edit team member' : 'New team member'} />

      <AvatarPicker
        name={name || 'New cleaner'}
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
        label="Name"
        value={name}
        onChangeText={setName}
        error={errors.name}
        placeholder="First and last name"
        autoCapitalize="words"
      />

      <View style={styles.row}>
        <TextField
          label="Hourly rate ($)"
          value={rate}
          onChangeText={setRate}
          error={errors.hourlyRate}
          keyboardType="decimal-pad"
          placeholder="20"
          style={styles.rowItem}
        />
        <View style={styles.activeField}>
          <AppText variant="label">Available for bookings</AppText>
          <View style={styles.switchRow}>
            <Switch
              value={active}
              onValueChange={setActive}
              trackColor={{ false: colors.line, true: colors.primaryTint }}
              thumbColor={active ? colors.primary : colors.surface}
              accessibilityLabel="Available for bookings"
            />
            <AppText variant="caption">{active ? 'Active' : 'Paused'}</AppText>
          </View>
        </View>
      </View>

      <NationalityPicker value={nationality} onChange={setNationality} error={errors.nationality} />

      <ServicePicker value={services} onChange={setServices} error={errors.services} />

      <TextField
        label="Short bio"
        value={bio}
        onChangeText={setBio}
        error={errors.bio}
        placeholder="What this cleaner is especially good at"
        multiline
        maxLength={240}
        hint={`${bio.length}/240 characters`}
      />

      <View style={styles.scheduleBlock}>
        <AppText variant="label">Weekly schedule</AppText>
        <AppText variant="caption">
          Clients can only book start times that fit inside these hours.
        </AppText>
        <ScheduleEditor value={schedule} onChange={setSchedule} error={errors.schedule} />
      </View>

      {formError ? <InlineMessage tone="error" message={formError} /> : null}

      {worker ? (
        <Button
          label="Remove from team"
          variant="danger"
          icon="trash-outline"
          onPress={() => setConfirmOpen(true)}
        />
      ) : null}

      <ConfirmDialog
        visible={confirmOpen}
        title={`Remove ${worker?.name ?? 'this cleaner'}?`}
        message="They will disappear from your public catalogue and can no longer be booked. Existing bookings stay in your clients' histories. This can't be undone."
        confirmLabel="Remove"
        cancelLabel="Keep on team"
        loading={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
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
    alignItems: 'flex-start',
  },
  rowItem: {
    flex: 1,
  },
  activeField: {
    flex: 1,
    gap: spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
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
