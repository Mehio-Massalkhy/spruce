export const SERVICE_OPTIONS = [
  'Regular clean',
  'Deep clean',
  'End of tenancy',
  'Move-in clean',
  'Kitchen & bath',
  'Laundry & ironing',
  'Eco products',
  'Same-day',
] as const;

export const NATIONALITIES = [
  'Lebanon',
  'Syria',
  'Jordan',
  'Palestine',
  'Egypt',
  'Iraq',
  'Turkey',
  'Cyprus',
  'Philippines',
  'Ethiopia',
  'Sri Lanka',
  'Nepal',
  'Bangladesh',
  'Sudan',
] as const;

const FLAGS: Record<string, string> = {
  Lebanon: '🇱🇧',
  Syria: '🇸🇾',
  Jordan: '🇯🇴',
  Palestine: '🇵🇸',
  Egypt: '🇪🇬',
  Iraq: '🇮🇶',
  Turkey: '🇹🇷',
  Cyprus: '🇨🇾',
  Philippines: '🇵🇭',
  Ethiopia: '🇪🇹',
  'Sri Lanka': '🇱🇰',
  Nepal: '🇳🇵',
  Bangladesh: '🇧🇩',
  Sudan: '🇸🇩',
};

export function flagFor(nationality: string): string {
  return FLAGS[nationality] ?? '🌍';
}

export const AVATAR_OPTIONS: { emoji: string; tone: number; label: string }[] = [
  { emoji: '', tone: 5, label: 'Monogram' },
  { emoji: '👩🏻', tone: 1, label: 'Portrait one' },
  { emoji: '👩🏼', tone: 0, label: 'Portrait two' },
  { emoji: '👩🏽', tone: 4, label: 'Portrait three' },
  { emoji: '👩🏾', tone: 3, label: 'Portrait four' },
  { emoji: '👩🏿', tone: 7, label: 'Portrait five' },
  { emoji: '👨🏻', tone: 2, label: 'Portrait six' },
  { emoji: '👨🏽', tone: 6, label: 'Portrait seven' },
  { emoji: '👨🏿', tone: 1, label: 'Portrait eight' },
];

export const SERVICE_FEE = 2;

export const PRICE_FILTER_OPTIONS = [
  { label: 'Any rate', value: null },
  { label: 'Up to $10/hr', value: 10 },
  { label: 'Up to $13/hr', value: 13 },
  { label: 'Up to $16/hr', value: 16 },
];

export const DISTANCE_FILTER_OPTIONS = [
  { label: 'Within 2 km', value: 2 },
  { label: 'Within 5 km', value: 5 },
  { label: 'Within 10 km', value: 10 },
  { label: 'Any distance', value: null },
];

export const HOME_AREA = 'Achrafieh, Beirut';
