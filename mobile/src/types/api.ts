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

export interface UserPreferences {
  theme: ThemeOption;
  notificationHour: number;
  notificationMinute: number;
  defaultReminderDays: number[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RenewalEntry {
  id: string;
  previousExpiryDate: string;
  newExpiryDate: string;
  renewedAt: string;
  pricePaid: number | null;
  note: string;
}

export interface TrackedItem {
  id: string;
  name: string;
  category: ItemCategory;
  expiryDate: string; // YYYY-MM-DD
  daysRemaining: number;
  status: ItemStatus;
  notes: string;
  hasPhoto: boolean;
  photo?: string | null;
  price: number | null;
  currency: string;
  repeatCycle: RepeatCycle;
  reminderDays: number[];
  notificationsEnabled: boolean;
  isUsed?: boolean;
  usedAt?: string | null;
  renewalHistoryCount: number;
  renewalHistory?: RenewalEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  today: string;
  counts: {
    total: number;
    safe: number;
    expiringSoon: number;
    expired: number;
    used?: number;
  };
  savings?: {
    usedCount: number;
    usedBeforeExpiryCount: number;
    savedAmount: number;
    wastedAmount: number;
  };
  byCategory: Record<ItemCategory, number>;
  upcoming: TrackedItem[];
}

export interface ItemListResponse {
  today: string;
  items: TrackedItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export interface ItemInput {
  name: string;
  category: ItemCategory;
  expiryDate: string;
  notes?: string;
  photo?: string | null;
  price?: number | null;
  currency?: string;
  repeatCycle?: RepeatCycle;
  reminderDays?: number[];
  notificationsEnabled?: boolean;
}
