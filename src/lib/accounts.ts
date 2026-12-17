import type { DemoAccount, LoginMode } from './types';

export const DEMO_PASSWORD = 'cleanhome';

/**
 * Demo accounts created by the backend seed script (backend/prisma/seed.js).
 * Provider IDs come from the seed order: Cedrus Home Care is p-1, Rana Khalil is p-2.
 */
export const demoAccounts: DemoAccount[] = [
  {
    email: 'rami@spruce.app',
    password: DEMO_PASSWORD,
    role: 'customer',
    name: 'Rami Fares',
    description: 'Customer · Achrafieh, Beirut',
  },
  {
    email: 'rana@spruce.app',
    password: DEMO_PASSWORD,
    role: 'provider',
    providerKind: 'independent',
    providerId: 'p-2',
    name: 'Rana Khalil',
    description: 'Independent cleaner · Hamra',
  },
  {
    email: 'hello@cedrushome.lb',
    password: DEMO_PASSWORD,
    role: 'provider',
    providerKind: 'company',
    providerId: 'p-1',
    name: 'Cedrus Home Care',
    description: 'Cleaning company · Achrafieh',
  },
];

/**
 * Providers sign in through their own door: companies and independent
 * cleaners never share a demo account list.
 */
export function accountsForMode(mode: LoginMode): DemoAccount[] {
  if (mode === 'customer') {
    return demoAccounts.filter((account) => account.role === 'customer');
  }
  return demoAccounts.filter(
    (account) => account.role === 'provider' && account.providerKind === mode,
  );
}
