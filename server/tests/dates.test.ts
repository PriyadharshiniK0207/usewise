import {
  advanceExpiryDate,
  computeItemStatus,
  formatDateOnlyUtc,
  getDaysRemaining,
  isValidDateOnlyString,
  parseDateOnlyToUtc
} from '../src/utils/dates';

describe('Date utilities', () => {
  it('parses valid YYYY-MM-DD dates and rejects invalid calendar dates', () => {
    const parsed = parseDateOnlyToUtc('2026-07-15');
    expect(formatDateOnlyUtc(parsed)).toBe('2026-07-15');
    expect(isValidDateOnlyString('2026-02-30')).toBe(false);
    expect(isValidDateOnlyString('2024-02-29')).toBe(true);
    expect(isValidDateOnlyString('2025-02-29')).toBe(false);
    expect(isValidDateOnlyString('15-07-2026')).toBe(false);
  });

  it('computes exact days remaining and statuses', () => {
    const today = parseDateOnlyToUtc('2026-12-30');
    expect(getDaysRemaining(parseDateOnlyToUtc('2026-12-29'), today)).toBe(-1);
    expect(computeItemStatus(parseDateOnlyToUtc('2026-12-29'), today)).toBe('expired');

    expect(getDaysRemaining(parseDateOnlyToUtc('2026-12-30'), today)).toBe(0);
    expect(computeItemStatus(parseDateOnlyToUtc('2026-12-30'), today)).toBe('expiring_soon');

    expect(getDaysRemaining(parseDateOnlyToUtc('2027-01-06'), today)).toBe(7);
    expect(computeItemStatus(parseDateOnlyToUtc('2027-01-06'), today)).toBe('expiring_soon');

    expect(getDaysRemaining(parseDateOnlyToUtc('2027-01-07'), today)).toBe(8);
    expect(computeItemStatus(parseDateOnlyToUtc('2027-01-07'), today)).toBe('safe');
  });

  it('advances monthly and yearly cycles with safe end-of-month clamping', () => {
    expect(formatDateOnlyUtc(advanceExpiryDate(parseDateOnlyToUtc('2026-01-31'), 'monthly'))).toBe(
      '2026-02-28'
    );
    expect(formatDateOnlyUtc(advanceExpiryDate(parseDateOnlyToUtc('2024-01-31'), 'monthly'))).toBe(
      '2024-02-29'
    );
    expect(formatDateOnlyUtc(advanceExpiryDate(parseDateOnlyToUtc('2026-12-15'), 'monthly'))).toBe(
      '2027-01-15'
    );
    expect(formatDateOnlyUtc(advanceExpiryDate(parseDateOnlyToUtc('2024-02-29'), 'yearly'))).toBe(
      '2025-02-28'
    );
  });
});
