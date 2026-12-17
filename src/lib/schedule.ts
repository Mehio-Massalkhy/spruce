import { WEEKDAYS, type ScheduleBlock, type Weekday } from './types';

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const WEEKDAY_LONG: Record<Weekday, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function weekdayOf(date: Date): Weekday {
  return WEEKDAYS[(date.getDay() + 6) % 7];
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${`${hours}`.padStart(2, '0')}:${`${mins}`.padStart(2, '0')}`;
}

export function timeToMinutes(time: string): number {
  const [hours, mins] = time.split(':').map(Number);
  return (hours ?? 0) * 60 + (mins ?? 0);
}

export function scheduleForDay(schedule: ScheduleBlock[], day: Weekday): ScheduleBlock[] {
  return schedule.filter((block) => block.day === day);
}

export function isAvailableOn(schedule: ScheduleBlock[], date: Date): boolean {
  return scheduleForDay(schedule, weekdayOf(date)).length > 0;
}

export function availableSlots(schedule: ScheduleBlock[], date: Date, hours: number): string[] {
  const day = weekdayOf(date);
  const slots: string[] = [];
  scheduleForDay(schedule, day).forEach((block) => {
    const start = timeToMinutes(block.start);
    const end = timeToMinutes(block.end);
    for (let cursor = start; cursor + hours * 60 <= end; cursor += 60) {
      slots.push(minutesToTime(cursor));
    }
  });
  return [...new Set(slots)].sort();
}

export function formatTimeRange(startTime: string, hours: number): string {
  return `${startTime} – ${minutesToTime(timeToMinutes(startTime) + hours * 60)}`;
}

export function formatHours(hours: number): string {
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

export function formatDateShort(iso: string): string {
  const date = parseISODate(iso);
  return `${WEEKDAYS[(date.getDay() + 6) % 7]} ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

export function formatDateLong(iso: string): string {
  const date = parseISODate(iso);
  return `${WEEKDAY_LONG[weekdayOf(date)]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function formatMonthYear(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`;
}

export function money(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export function distanceLabel(km: number): string {
  return `${km.toFixed(1)} km away`;
}

export function nextAvailableDate(schedule: ScheduleBlock[], fromDays = 0): Date | null {
  for (let offset = fromDays; offset < fromDays + 21; offset += 1) {
    const date = startOfDay(new Date());
    date.setDate(date.getDate() + offset);
    if (isAvailableOn(schedule, date)) return date;
  }
  return null;
}

export function nextAvailabilityLabel(schedule: ScheduleBlock[]): string {
  if (schedule.length === 0) return 'No days published';
  const date = nextAvailableDate(schedule);
  if (!date) return 'No open days';
  const blocks = scheduleForDay(schedule, weekdayOf(date));
  const first = blocks[0]?.start ?? '';
  const todayIso = toISODate(new Date());
  const iso = toISODate(date);
  if (iso === todayIso) return `Today from ${first}`;
  return `Next ${WEEKDAYS[(date.getDay() + 6) % 7]} · ${first}`;
}

export function scheduleSummary(schedule: ScheduleBlock[]): string {
  if (schedule.length === 0) return 'No working days set';
  const first = schedule[0];
  const sameHours = schedule.every((block) => block.start === first.start && block.end === first.end);
  const days = WEEKDAYS.filter((day) => schedule.some((block) => block.day === day));
  const indexes = days.map((day) => WEEKDAYS.indexOf(day));
  const contiguous = indexes.every((value, index) => index === 0 || value === indexes[index - 1] + 1);
  const dayLabel =
    days.length === 7
      ? 'Every day'
      : contiguous && days.length > 2
        ? `${days[0]}–${days[days.length - 1]}`
        : days.join(', ');
  return sameHours ? `${dayLabel} · ${first.start}–${first.end}` : dayLabel;
}

export function buildMonthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
