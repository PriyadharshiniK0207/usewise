export const ITEM_CATEGORIES = [
  'Food',
  'Medicine',
  'Skincare',
  'Documents',
  'Insurance',
  'Subscription',
  'Bills',
  'Warranty',
  'Vehicle',
  'Fitness',
  'Education',
  'Other'
] as const;

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export const REPEAT_CYCLES = ['none', 'monthly', 'yearly'] as const;
export type RepeatCycle = (typeof REPEAT_CYCLES)[number];

export const ITEM_STATUSES = ['safe', 'expiring_soon', 'expired'] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const THEME_OPTIONS = ['system', 'light', 'dark'] as const;
export type ThemeOption = (typeof THEME_OPTIONS)[number];

export const EXPIRING_SOON_DAYS = 7;
export const DEFAULT_REMINDER_DAYS = [30, 7, 1, 0] as const;
export const DEFAULT_NOTIFICATION_HOUR = 9;
export const DEFAULT_NOTIFICATION_MINUTE = 0;
export const DEFAULT_CURRENCY = 'USD';

/** Max base64 JPEG data URI length (~350 KB binary image ≈ ~470 KB base64 text) */
export const MAX_PHOTO_DATA_URI_LENGTH = 500_000;
export const MAX_RENEWAL_HISTORY_ENTRIES = 100;
