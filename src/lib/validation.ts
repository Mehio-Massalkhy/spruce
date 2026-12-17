import { z } from 'zod';

import { WEEKDAYS, type ProviderKind } from './types';

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour time, like 09:00');

export const scheduleBlockSchema = z
  .object({
    day: z.enum(WEEKDAYS),
    start: timeSchema,
    end: timeSchema,
  })
  .refine((block) => block.start < block.end, {
    message: 'Finish time must be after the start time',
    path: ['end'],
  });

export const scheduleSchema = z
  .array(scheduleBlockSchema)
  .min(1, 'Add at least one working day');

const rateSchema = z
  .string()
  .trim()
  .min(1, 'Enter an hourly rate')
  .refine((value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 5 && parsed <= 50;
  }, 'Enter a rate between $5 and $50');

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email address')
  .email('Enter a valid email address');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(80, 'Password is too long');

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(80, 'Name is too long'),
    email: emailSchema,
    password: passwordSchema,
    mode: z.enum(['customer', 'independent', 'company']),
    providerName: z.string().trim().max(60, 'Keep the name under 60 characters'),
  })
  .superRefine((data, context) => {
    if (data.mode !== 'customer' && data.providerName.length < 2) {
      context.addIssue({
        code: 'custom',
        path: ['providerName'],
        message: 'Enter the name clients will see',
      });
    }
  });

export const bookingSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a day for your clean'),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a start time'),
  hours: z
    .number()
    .int()
    .min(2, 'The minimum booking is 2 hours')
    .max(8, 'The maximum booking is 8 hours'),
  address: z
    .string()
    .trim()
    .min(6, 'Enter the full address, including the building or street')
    .max(140, 'Keep the address under 140 characters'),
  notes: z.string().trim().max(240, 'Keep notes under 240 characters'),
});

export const workerSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name').max(48, 'Name is too long'),
  nationality: z.string().min(1, 'Select a nationality'),
  hourlyRate: rateSchema,
  bio: z
    .string()
    .trim()
    .min(20, 'Write at least 20 characters so clients know what you offer')
    .max(240, 'Keep the bio under 240 characters'),
  services: z.array(z.string()).min(1, 'Choose at least one service'),
  schedule: scheduleSchema,
  active: z.boolean(),
});

export function providerProfileSchema(kind: ProviderKind) {
  return z.object({
    name: z.string().trim().min(2, 'Enter a name').max(48, 'Name is too long'),
    tagline: z
      .string()
      .trim()
      .min(6, 'Add a short tagline, at least 6 characters')
      .max(70, 'Keep the tagline under 70 characters'),
    city: z.string().trim().min(2, 'Enter the area you cover'),
    nationality: z.string().min(1, 'Select a nationality'),
    hourlyRate: rateSchema,
    bio: z
      .string()
      .trim()
      .min(30, 'Write at least 30 characters about your service')
      .max(400, 'Keep the bio under 400 characters'),
    services: z.array(z.string()).min(1, 'Choose at least one service'),
    schedule: kind === 'independent' ? scheduleSchema : z.array(scheduleBlockSchema),
    avatarEmoji: z.string(),
    avatarTone: z.number().int().min(0).max(7),
    avatarUri: z.string().optional(),
  });
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}
