import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AvailabilityCalendar } from '@/components/ui/AvailabilityCalendar';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip, ChipWrap } from '@/components/ui/Chip';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { HoursStepper } from '@/components/ui/HoursStepper';
import { InlineMessage } from '@/components/ui/InlineMessage';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/context/AppContext';
import { bookingTotal, isPastBooking } from '@/lib/booking';
import { findCleaner } from '@/lib/lookup';
import {
  availableSlots,
  formatDateLong,
  formatHours,
  formatTimeRange,
  money,
  parseISODate,
} from '@/lib/schedule';
import { cardShadow, colors, radii, spacing } from '@/lib/theme';
import type { Booking } from '@/lib/types';
import { bookingSchema, fieldErrors } from '@/lib/validation';

export default function BookingDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { bookings } = useApp();
  const booking = bookings.find((item) => item.id === params.id);

  if (!booking) {
    return (
      <Screen>
        <ScreenHeader title="Booking details" />
        <EmptyState
          icon="calendar-clear-outline"
          title="This booking is gone"
          message="It may have been cancelled or removed. Your other bookings are waiting in the bookings tab."
          actionLabel="Back to bookings"
          onAction={() => router.replace('/bookings')}
        />
      </Screen>
    );
  }

  return <BookingDetail booking={booking} />;
}

function BookingDetail({ booking }: { booking: Booking }) {
  const router = useRouter();
  const { catalog, updateBooking, deleteBooking } = useApp();
  const { show } = useToast();
  const found = findCleaner(catalog, booking.cleanerId);
  const schedule = found?.cleaner.schedule ?? [];

  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(booking.date);
  const [startTime, setStartTime] = useState(booking.startTime);
  const [hours, setHours] = useState(booking.hours);
  const [address, setAddress] = useState(booking.address);
  const [notes, setNotes] = useState(booking.notes);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const past = isPastBooking(booking);
  const slots = availableSlots(schedule, parseISODate(date), hours);
  const effectiveStartTime = slots.includes(startTime) ? startTime : (slots[0] ?? '');
  const editedTotal = bookingTotal(booking.hourlyRate, hours);

  function beginEdit() {
    setDate(booking.date);
    setStartTime(booking.startTime);
    setHours(booking.hours);
    setAddress(booking.address);
    setNotes(booking.notes);
    setErrors({});
    setFormError(null);
    setEditing(true);
  }

  async function handleSave() {
    const payload = {
      date,
      startTime: effectiveStartTime,
      hours,
      address,
      notes,
    };
    const result = bookingSchema.safeParse(payload);
    const nextErrors = result.success ? {} : fieldErrors(result.error);
    if (slots.length === 0) {
      nextErrors.startTime = 'No start time fits that duration on this day.';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFormError('Please fix the highlighted fields before saving.');
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      await updateBooking(booking.id, payload);
      setEditing(false);
      show('Booking updated');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Your changes could not be saved. Try again.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteBooking(booking.id);
      setConfirmOpen(false);
      show('Booking cancelled');
      if (router.canGoBack()) router.back();
      else router.replace('/bookings');
    } catch (error) {
      setConfirmOpen(false);
      setFormError(
        error instanceof Error ? error.message : 'This booking could not be cancelled.',
      );
      show('Could not cancel the booking', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Screen contentStyle={styles.content}>
      <ScreenHeader title="Booking details" />

      <View style={styles.statusRow}>
        <View style={[styles.statusPill, past ? styles.completedPill : styles.upcomingPill]}>
          <Ionicons
            name={past ? 'checkmark-done' : 'time-outline'}
            size={13}
            color={past ? colors.inkSoft : colors.primary}
          />
          <AppText variant="caption" tone={past ? 'soft' : 'primary'} style={styles.statusText}>
            {past ? 'Completed' : 'Upcoming'}
          </AppText>
        </View>
        <AppText variant="caption">Booked {new Date(booking.createdAt).toLocaleDateString('en-GB')}</AppText>
      </View>

      <View style={styles.cleanerCard}>
        <Avatar
          name={booking.cleanerName}
          emoji={found?.cleaner.avatarEmoji}
          tone={found?.cleaner.avatarTone ?? 0}
          uri={found?.cleaner.avatarUri}
          size={54}
        />
        <View style={styles.cleanerInfo}>
          <AppText variant="section">{booking.cleanerName}</AppText>
          <AppText variant="caption">{booking.providerName}</AppText>
        </View>
        <View style={styles.cleanerRate}>
          <AppText variant="bodyStrong" tone="primary">
            {money(booking.hourlyRate)}
          </AppText>
          <AppText variant="caption">per hour</AppText>
        </View>
      </View>

      {!found ? (
        <InlineMessage
          tone="warning"
          message="This cleaner is no longer listed, so this booking can't be rescheduled. You can still cancel it."
        />
      ) : null}

      <View style={styles.card}>
        <DetailRow label="Date" value={formatDateLong(booking.date)} icon="calendar-outline" />
        <DetailRow
          label="Time"
          value={`${formatTimeRange(booking.startTime, booking.hours)} · ${formatHours(booking.hours)}`}
          icon="time-outline"
        />
        <DetailRow label="Address" value={booking.address} icon="home-outline" />
        {booking.notes ? (
          <DetailRow label="Access notes" value={booking.notes} icon="document-text-outline" />
        ) : null}
        <DetailRow label="Total" value={money(booking.total)} icon="card-outline" emphasis />
      </View>

      {editing ? (
        <View style={styles.editCard}>
          <View style={styles.editHeader}>
            <AppText variant="section">Change your booking</AppText>
            <Button
              label="Cancel"
              variant="quiet"
              compact
              onPress={() => {
                setEditing(false);
                setFormError(null);
                setErrors({});
              }}
            />
          </View>

          {found ? (
            <>
              <AvailabilityCalendar schedule={schedule} selectedDate={date} onSelectDate={setDate} />
              {errors.date ? (
                <AppText variant="caption" tone="danger">
                  {errors.date}
                </AppText>
              ) : null}

              <AppText variant="label">Start time</AppText>
              {slots.length === 0 ? (
                <InlineMessage
                  tone="warning"
                  message="No start time fits that duration on this day. Try another day or fewer hours."
                />
              ) : (
                <ChipWrap>
                  {slots.map((slot) => (
                    <Chip
                      key={slot}
                      label={slot}
                      selected={effectiveStartTime === slot}
                      onPress={() => setStartTime(slot)}
                    />
                  ))}
                </ChipWrap>
              )}
              {errors.startTime ? (
                <AppText variant="caption" tone="danger">
                  {errors.startTime}
                </AppText>
              ) : null}

              <AppText variant="label">Duration</AppText>
              <HoursStepper value={hours} onChange={setHours} hourlyRate={booking.hourlyRate} />
              {errors.hours ? (
                <AppText variant="caption" tone="danger">
                  {errors.hours}
                </AppText>
              ) : null}
            </>
          ) : null}

          <TextField
            label="Address"
            value={address}
            onChangeText={(value) => {
              setAddress(value);
              if (errors.address) setErrors((current) => ({ ...current, address: '' }));
            }}
            error={errors.address}
            leftIcon="home-outline"
          />
          <TextField
            label="Access notes"
            value={notes}
            onChangeText={(value) => {
              setNotes(value);
              if (errors.notes) setErrors((current) => ({ ...current, notes: '' }));
            }}
            multiline
            maxLength={240}
            error={errors.notes}
          />

          {found ? (
            <View style={styles.newTotal}>
              <AppText variant="small" tone="muted">
                New total
              </AppText>
              <AppText variant="bodyStrong">{money(editedTotal)}</AppText>
            </View>
          ) : null}

          {formError ? <InlineMessage tone="error" message={formError} /> : null}

          <Button label="Save changes" icon="checkmark" onPress={handleSave} loading={saving} />
        </View>
      ) : (
        <View style={styles.actions}>
          {formError ? <InlineMessage tone="error" message={formError} /> : null}
          {!past ? (
            <>
              <Button
                label="Reschedule or edit"
                icon="create-outline"
                variant="secondary"
                onPress={beginEdit}
                disabled={!found}
              />
              <Button
                label="Cancel booking"
                icon="close-circle-outline"
                variant="danger"
                onPress={() => setConfirmOpen(true)}
              />
            </>
          ) : (
            <Button
              label="Book this cleaner again"
              icon="calendar-outline"
              onPress={() =>
                router.push({
                  pathname: '/book/[cleanerId]',
                  params: { cleanerId: booking.cleanerId },
                })
              }
              disabled={!found}
            />
          )}
        </View>
      )}

      {past ? (
        <InlineMessage
          tone="info"
          message="This clean has already happened. You can copy it into a new booking with the same cleaner."
        />
      ) : null}

      <ConfirmDialog
        visible={confirmOpen}
        title="Cancel this booking?"
        message="The clean will be removed from your bookings and this can't be undone."
        confirmLabel="Cancel booking"
        cancelLabel="Keep it"
        loading={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </Screen>
  );
}

function DetailRow({
  label,
  value,
  icon,
  emphasis = false,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  emphasis?: boolean;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailLabel}>
        <Ionicons name={icon} size={15} color={colors.muted} />
        <AppText variant="caption">{label}</AppText>
      </View>
      <AppText
        variant={emphasis ? 'bodyStrong' : 'small'}
        tone={emphasis ? 'ink' : 'soft'}
        style={styles.detailValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  upcomingPill: {
    backgroundColor: colors.primaryTint,
  },
  completedPill: {
    backgroundColor: colors.surfaceAlt,
  },
  statusText: {
    fontWeight: '700',
  },
  cleanerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    ...cardShadow,
  },
  cleanerInfo: {
    flex: 1,
    gap: 2,
  },
  cleanerRate: {
    alignItems: 'flex-end',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  detailLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 0,
  },
  detailValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  actions: {
    gap: spacing.sm,
  },
  editCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  editHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  newTotal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
});
