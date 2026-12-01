import { PriceTier } from '../types/hungry';

export function calculateInterestOverlap(
  userInterests: string[],
  otherInterests: string[],
  userTeam?: string,
  otherTeam?: string
): { shared: string[]; scorePercent: number; sameTeam: boolean } {
  const shared = userInterests.filter((item) => otherInterests.includes(item));
  const sameTeam = Boolean(
    userTeam && otherTeam && userTeam.trim().toLowerCase() === otherTeam.trim().toLowerCase()
  );

  const denominator = Math.max(Math.min(userInterests.length, otherInterests.length), 1);
  const rawPercent = Math.round(((shared.length + (sameTeam ? 1 : 0)) / (denominator + (sameTeam ? 1 : 0))) * 100);
  return {
    shared,
    scorePercent: Math.min(99, Math.max(15, rawPercent)),
    sameTeam,
  };
}

export function formatPriceTier(tier: PriceTier): string {
  return '€'.repeat(tier);
}

export function formatDateItalian(dateISO: string): string {
  const parts = dateISO.split('-');
  if (parts.length !== 3) return dateISO;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const date = new Date(year, month, day);
  return date.toLocaleDateString('it-IT', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function isAtLeast18(birthDateISO: string): boolean {
  const birth = new Date(birthDateISO);
  if (Number.isNaN(birth.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 18;
}
