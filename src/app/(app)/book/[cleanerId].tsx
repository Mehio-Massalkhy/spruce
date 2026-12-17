import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AvailabilityCalendar } from '@/components/ui/AvailabilityCalendar';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip, ChipWrap } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { HoursStepper } from '@/components/ui/HoursStepper';
import { InlineMessage } from '@/components/ui/InlineMessage';
import { Rating } from '@/components/ui/Rating';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/context/AppContext';
import { bookingTotal } from '@/lib/booking';
import { findCleaner } from '@/lib/lookup';
import { flagFor, SERVICE_FEE } from '@/lib/options';
import {
  availableSlots,
  formatDateLong,
  formatHours,
  formatTimeRange,
  money,
  parseISODate,
  toISODate,
} from '@/lib/schedule';
import { cardShadow, colors, radii, spacing } from '@/lib/theme';
import type { Booking, Cleaner, Provider } from '@/lib/types';
import { bookingSchema, fieldErrors } from '@/lib/validation';

export default function BookScreen() {
  const params = useLocalSearchParams<{ cleanerId?: string }>();
  const router = useRouter();
  const { catalog } = useApp();
  const found = findCleaner(catalog, params.cleanerId ?? '');

  if (!found || !found.cleaner.active) {
    return (
      <Screen>
        <ScreenHeader title="Book a clean" />
        <EmptyState
          icon="calendar-outline"
          title="That cleaner isn't available"
          message="They may have been removed from the team. Browse the catalogue and pick someone else."
          actionLabel="Back to discover"
          onAction={() => router.replace('/discover')}
        />
      </Screen>
    );
  }

  return <BookingFlow provider={found.provider} cleaner={found.cleaner} />;
}

function BookingFlow({ provider, cleaner }: { provider: Provider; cleaner: Cleaner }) {
  const router = useRouter();
  const { bookings, createBooking } = useApp();
  const { show } = useToast();

  const todayISO = toISODate(new Date());
  const defaultAddress =
    bookings.find((booking) => booking.date >= todayISO)?.address ?? bookings[0]?.address ?? '';

  const [date, setDate] = useState<string | null>(null);
  const [startTime, setStartTime] = useState('');
  const [hours, setHours] = useState(3);
  const [address, setAddress] = useState(defaultAddress);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const slots = date ? availableSlots(cleaner.schedule, parseISODate(date), hours) : [];
  const effectiveStartTime = slots.includes(startTime) ? startTime : (slots[0] ?? '');
  const total = bookingTotal(cleaner.hourlyRate, hours);

  async function handleConfirm() {
    const payload = {
      date: date ?? '',
      startTime: effectiveStartTime,
      hours,
      address,
      notes,
    };
    const result = bookingSchema.safeParse(payload);
    const nextErrors = result.success ? {} : fieldErrors(result.error);

    if (date && slots.length === 0) {
      nextErrors.startTime = 'No start time fits that duration on this day.';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFormError('Please fix the highlighted fields before booking.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const booking = await createBooking({
        cleanerId: cleaner.id,
        date: payload.date,
        startTime: payload.startTime,
        hours,
        address,
        notes,
      });
      setConfirmed(booking);
      show('Booking confirmed — see you then.');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Your booking could not be saved. Try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <Screen
        footer={
          <Button
            label="View my bookings"
            icon="calendar-outline"
            onPress={() => router.replace('/bookings')}
          />
        }>
        <ScreenHeader title="Booking confirmed" />
        <View style={styles.successCard}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={28} color={colors.white} />
          </View>
          <AppText variant="displaySmall" style={styles.successTitle}>
            You're booked.
          </AppText>
          <AppText variant="body" tone="soft" style={styles.successCopy}>
            {confirmed.cleanerName} will be with you on {formatDateLong(confirmed.date)} at{' '}
            {confirmed.startTime}.
          </AppText>
        </View>

        <View style={styles.summaryCard}>
          <SummaryRow label="Cleaner" value={confirmed.cleanerName} />
          <SummaryRow label="Date" value={formatDateLong(confirmed.date)} />
          <SummaryRow
            label="Time"
            value={formatTimeRange(confirmed.startTime, confirmed.hours)}
          />
          <SummaryRow label="Duration" value={formatHours(confirmed.hours)} />
          <SummaryRow label="Address" value={confirmed.address} />
          <SummaryRow label="Total" value={money(confirmed.total)} emphasis last />
        </View>

        <Button
          label="Book another slot"
          variant="ghost"
          onPress={() => {
            setConfirmed(null);
            setDate(null);
            setStartTime('');
            setNotes('');
            setErrors({});
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen
      contentStyle={styles.content}
      footer={
        <Button
          label={`Confirm · ${money(total)}`}
          icon="checkmark"
          onPress={handleConfirm}
          loading={submitting}
        />
      }>
      <ScreenHeader title="Book a clean" />

      <View style={styles.cleanerCard}>
        <Avatar
          name={cleaner.name}
          emoji={cleaner.avatarEmoji}
          tone={cleaner.avatarTone}
          uri={cleaner.avatarUri}
          size={54}
          ring
        />
        <View style={styles.cleanerInfo}>
          <AppText variant="section" numberOfLines={1}>
            {cleaner.name}
          </AppText>
          <AppText variant="caption" numberOfLines={1}>
            {provider.kind === 'company' ? provider.name : 'Independent cleaner'}
          </AppText>
          <Rating value={cleaner.rating} reviews={cleaner.reviews} />
        </View>
        <View style={styles.cleanerRate}>
          <AppText variant="bodyStrong" tone="primary">
            {money(cleaner.hourlyRate)}
          </AppText>
          <AppText variant="caption">per hour</AppText>
        </View>
      </View>

      {cleaner.bio ? (
        <View style={styles.aboutCard}>
          <AppText variant="section">About {cleaner.name.split(' ')[0]}</AppText>
          <AppText variant="small" tone="soft">
            {cleaner.bio}
          </AppText>
          <View style={styles.aboutMeta}>
            <Ionicons name="flag-outline" size={13} color={colors.muted} />
            <AppText variant="caption">
              {flagFor(cleaner.nationality)} {cleaner.nationality}
            </AppText>
            <View style={styles.aboutDot} />
            <AppText variant="caption">{money(cleaner.hourlyRate)}/hr</AppText>
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionTitle step="1" title="Choose a day" />
        <AvailabilityCalendar schedule={cleaner.schedule} selectedDate={date} onSelectDate={setDate} />
        {errors.date ? (
          <AppText variant="caption" tone="danger">
            {errors.date}
          </AppText>
        ) : null}
      </View>

      <View style={styles.section}>
        <SectionTitle step="2" title="Pick a start time" />
        {!date ? (
          <AppText variant="small" tone="muted">
            Choose an available day above to see start times.
          </AppText>
        ) : slots.length === 0 ? (
          <InlineMessage
            tone="warning"
            message="No start time fits that many hours on this day. Try another day or a shorter clean."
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
      </View>

      <View style={styles.section}>
        <SectionTitle step="3" title="How long?" />
        <HoursStepper value={hours} onChange={setHours} hourlyRate={cleaner.hourlyRate} />
        <AppText variant="caption">
          Minimum 2 hours. {cleaner.name.split(' ')[0]} works{' '}
          {cleaner.schedule.length > 0 ? 'these hours' : 'no published hours yet'}; later start
          times leave room for the full clean.
        </AppText>
        {errors.hours ? (
          <AppText variant="caption" tone="danger">
            {errors.hours}
          </AppText>
        ) : null}
      </View>

      <View style={styles.section}>
        <SectionTitle step="4" title="Where should we come?" />
        <TextField
          label="Address"
          value={address}
          onChangeText={(value) => {
            setAddress(value);
            if (errors.address) setErrors((current) => ({ ...current, address: '' }));
          }}
          placeholder="Building, street, area"
          autoComplete="street-address"
          error={errors.address}
          leftIcon="home-outline"
        />
        <TextField
          label="Access notes (optional)"
          value={notes}
          onChangeText={(value) => {
            setNotes(value);
            if (errors.notes) setErrors((current) => ({ ...current, notes: '' }));
          }}
          placeholder="Gate codes, pets, where to find the key"
          multiline
          maxLength={240}
          error={errors.notes}
          hint={`${notes.length}/240 characters`}
        />
      </View>

      <View style={styles.priceCard}>
        <SummaryRow
          label={`${money(cleaner.hourlyRate)} × ${formatHours(hours)}`}
          value={money(cleaner.hourlyRate * hours)}
        />
        <SummaryRow label="Service fee" value={money(SERVICE_FEE)} />
        <View style={styles.priceDivider} />
        <SummaryRow label="Total" value={money(total)} emphasis last />
        <AppText variant="caption" style={styles.priceNote}>
          No payment is taken in the app. Arrange payment with your cleaner after the booking.
        </AppText>
      </View>

      {formError ? <InlineMessage tone="error" message={formError} /> : null}
    </Screen>
  );
}

function SectionTitle({ step, title }: { step: string; title: string }) {
  return (
    <View style={styles.sectionTitle}>
      <View style={styles.stepBadge}>
        <AppText variant="micro" tone="primary" style={styles.stepText}>
          {step}
        </AppText>
      </View>
      <AppText variant="section">{title}</AppText>
    </View>
  );
}

function SummaryRow({
  label,
  value,
  emphasis = false,
  last = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.summaryRow, last && styles.summaryRowLast]}>
      <AppText variant="small" tone={emphasis ? 'ink' : 'muted'} style={emphasis && styles.emphasis}>
        {label}
      </AppText>
      <AppText
        variant={emphasis ? 'bodyStrong' : 'small'}
        tone={emphasis ? 'ink' : 'soft'}
        style={styles.summaryValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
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
  aboutCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  aboutMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  aboutDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.lineStrong,
    marginHorizontal: 2,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 10,
  },
  priceCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  priceDivider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: spacing.xs,
  },
  priceNote: {
    marginTop: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: 3,
  },
  summaryRowLast: {
    paddingBottom: 0,
  },
  summaryValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  emphasis: {
    fontWeight: '700',
  },
  successCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
    ...cardShadow,
  },
  successIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  successTitle: {
    textAlign: 'center',
  },
  successCopy: {
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
  },
});
