import { EXPIRING_SOON_DAYS, ItemStatus, RepeatCycle } from '../constants/item';

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/**
 * Parses a YYYY-MM-DD string into a UTC midnight Date object,
 * throwing if the calendar date is invalid (e.g., 2026-02-30).
 */
export function parseDateOnlyToUtc(value: string): Date {
  const match = DATE_ONLY_REGEX.exec(value.trim());
  if (!match) {
    throw new Error('Date must use YYYY-MM-DD format.');
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error('Invalid calendar date.');
  }

  return date;
}

/**
 * Formats a Date into YYYY-MM-DD using UTC fields.
 */
export function formatDateOnlyUtc(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Resolves a client-supplied today query parameter (YYYY-MM-DD) or falls back to UTC today.
 */
export function resolveTodayUtc(todayParam?: string): Date {
  if (todayParam && DATE_ONLY_REGEX.test(todayParam.trim())) {
    try {
      return parseDateOnlyToUtc(todayParam);
    } catch {
      // Fallback to UTC today if caller passed an impossible date
    }
  }
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
}

/**
 * Normalizes any Date to UTC midnight.
 */
export function toUtcStartOfDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0));
}

/**
 * Whole calendar days remaining from `todayUtc` until `expiryDate`.
 * Negative = expired, 0 = expires today, positive = days in future.
 */
export function getDaysRemaining(expiryDate: Date, todayUtc: Date): number {
  const expStart = toUtcStartOfDay(expiryDate).getTime();
  const todayStart = toUtcStartOfDay(todayUtc).getTime();
  return Math.round((expStart - todayStart) / MS_PER_DAY);
}

export function computeItemStatus(expiryDate: Date, todayUtc: Date): ItemStatus {
  const days = getDaysRemaining(expiryDate, todayUtc);
  if (days < 0) return 'expired';
  if (days <= EXPIRING_SOON_DAYS) return 'expiring_soon';
  return 'safe';
}

function daysInUtcMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

/**
 * Advances an expiry date by the item's repeat cycle using safe calendar clamping.
 * Example: 2026-01-31 + monthly -> 2026-02-28
 * Example: 2024-02-29 + yearly  -> 2025-02-28
 */
export function advanceExpiryDate(currentExpiry: Date, cycle: Exclude<RepeatCycle, 'none'>): Date {
  const year = currentExpiry.getUTCFullYear();
  const month = currentExpiry.getUTCMonth();
  const day = currentExpiry.getUTCDate();

  if (cycle === 'monthly') {
    const targetMonthTotal = month + 1;
    const targetYear = year + Math.floor(targetMonthTotal / 12);
    const targetMonth = targetMonthTotal % 12;
    const clampedDay = Math.min(day, daysInUtcMonth(targetYear, targetMonth));
    return new Date(Date.UTC(targetYear, targetMonth, clampedDay, 0, 0, 0, 0));
  }

  const targetYear = year + 1;
  const clampedDay = Math.min(day, daysInUtcMonth(targetYear, month));
  return new Date(Date.UTC(targetYear, month, clampedDay, 0, 0, 0, 0));
}

export function isValidDateOnlyString(value: string): boolean {
  try {
    parseDateOnlyToUtc(value);
    return true;
  } catch {
    return false;
  }
}
