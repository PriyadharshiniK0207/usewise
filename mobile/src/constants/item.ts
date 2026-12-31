import { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ItemCategory, ItemStatus, RepeatCycle } from '../types/api';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface CategoryMeta {
  value: ItemCategory;
  label: string;
  icon: IoniconName;
  color: string;
  softLight: string;
  softDark: string;
  example: string;
  suggestedCycle: RepeatCycle;
}

export const CATEGORY_OPTIONS: CategoryMeta[] = [
  {
    value: 'Food',
    label: 'Food',
    icon: 'fast-food-outline',
    color: '#EA580C',
    softLight: '#FFEDD5',
    softDark: '#431A08',
    example: 'Milk, Bread, Groceries',
    suggestedCycle: 'none'
  },
  {
    value: 'Medicine',
    label: 'Medicine',
    icon: 'medkit-outline',
    color: '#E11D48',
    softLight: '#FFE4E6',
    softDark: '#440D1B',
    example: 'Tablets, Syrup, First-Aid',
    suggestedCycle: 'none'
  },
  {
    value: 'Skincare',
    label: 'Skincare',
    icon: 'sparkles-outline',
    color: '#EC4899',
    softLight: '#FCE7F3',
    softDark: '#4A0D2E',
    example: 'Sunscreen, Serum, Cream',
    suggestedCycle: 'none'
  },
  {
    value: 'Documents',
    label: 'Documents',
    icon: 'document-text-outline',
    color: '#2563EB',
    softLight: '#DBEAFE',
    softDark: '#102448',
    example: 'Passport, License, ID',
    suggestedCycle: 'yearly'
  },
  {
    value: 'Insurance',
    label: 'Insurance',
    icon: 'shield-checkmark-outline',
    color: '#0D9488',
    softLight: '#CCFBF1',
    softDark: '#0F3834',
    example: 'Health, Bike, Car Policy',
    suggestedCycle: 'yearly'
  },
  {
    value: 'Subscription',
    label: 'Subscription',
    icon: 'repeat-outline',
    color: '#7C3AED',
    softLight: '#EDE9FE',
    softDark: '#26144A',
    example: 'Netflix, Recharge, Apps',
    suggestedCycle: 'monthly'
  },
  {
    value: 'Bills',
    label: 'Bills',
    icon: 'flash-outline',
    color: '#F59E0B',
    softLight: '#FEF3C7',
    softDark: '#452A06',
    example: 'EB Bill, Wi-Fi, Gas, Rent',
    suggestedCycle: 'monthly'
  },
  {
    value: 'Warranty',
    label: 'Warranty',
    icon: 'ribbon-outline',
    color: '#D97706',
    softLight: '#FEF3C7',
    softDark: '#422809',
    example: 'Phone, Laptop, AC Bill',
    suggestedCycle: 'none'
  },
  {
    value: 'Vehicle',
    label: 'Vehicle',
    icon: 'car-outline',
    color: '#0284C7',
    softLight: '#E0F2FE',
    softDark: '#0B2D44',
    example: 'RC, PUC, Service Due',
    suggestedCycle: 'yearly'
  },
  {
    value: 'Fitness',
    label: 'Fitness',
    icon: 'barbell-outline',
    color: '#16A34A',
    softLight: '#DCFCE7',
    softDark: '#0E3820',
    example: 'Protein, Gym Pass, Vitamins',
    suggestedCycle: 'monthly'
  },
  {
    value: 'Education',
    label: 'Education',
    icon: 'school-outline',
    color: '#4F46E5',
    softLight: '#E0E7FF',
    softDark: '#1E1B4B',
    example: 'Exam Fee, Library Book',
    suggestedCycle: 'none'
  },
  {
    value: 'Other',
    label: 'Other',
    icon: 'cube-outline',
    color: '#475569',
    softLight: '#E2E8F0',
    softDark: '#1E293B',
    example: 'Domain, Rent, Coupon',
    suggestedCycle: 'none'
  }
];

export const CATEGORY_META_MAP: Record<ItemCategory, CategoryMeta> = CATEGORY_OPTIONS.reduce(
  (acc, cur) => {
    acc[cur.value] = cur;
    return acc;
  },
  {} as Record<ItemCategory, CategoryMeta>
);

export const CATEGORY_ICON_MAP: Record<ItemCategory, IoniconName> = CATEGORY_OPTIONS.reduce(
  (acc, cur) => {
    acc[cur.value] = cur.icon;
    return acc;
  },
  {} as Record<ItemCategory, IoniconName>
);

export const REPEAT_CYCLE_OPTIONS: Array<{ value: RepeatCycle; label: string; hint: string }> = [
  { value: 'none', label: 'One-time', hint: 'Expires once' },
  { value: 'monthly', label: 'Monthly', hint: 'Auto +1 month' },
  { value: 'yearly', label: 'Yearly', hint: 'Auto +1 year' }
];

export const REMINDER_DAY_PRESETS = [30, 14, 7, 3, 1, 0] as const;

export const STATUS_LABELS: Record<ItemStatus, string> = {
  safe: 'Safe',
  expiring_soon: 'Expiring Soon',
  expired: 'Expired'
};

export const CURRENCY_OPTIONS = ['INR', 'USD', 'EUR', 'GBP'] as const;

export function formatReminderLabel(day: number): string {
  if (day === 0) return 'On the day';
  if (day === 1) return '1 day before';
  return `${day} days before`;
}

export interface SmartTemplate {
  id: string;
  label: string;
  name: string;
  category: ItemCategory;
  daysFromNow: number;
  repeatCycle: RepeatCycle;
  reminderDays: number[];
  icon: IoniconName;
  color: string;
}

export const SMART_TEMPLATES: SmartTemplate[] = [
  {
    id: 'milk',
    label: 'Milk',
    name: 'Milk Packet',
    category: 'Food',
    daysFromNow: 3,
    repeatCycle: 'none',
    reminderDays: [1, 0],
    icon: 'fast-food-outline',
    color: '#EA580C'
  },
  {
    id: 'medicine',
    label: 'Medicine',
    name: 'Medicine Strip',
    category: 'Medicine',
    daysFromNow: 90,
    repeatCycle: 'none',
    reminderDays: [14, 7, 1, 0],
    icon: 'medkit-outline',
    color: '#E11D48'
  },
  {
    id: 'sunscreen',
    label: 'Sunscreen',
    name: 'Sunscreen SPF 50',
    category: 'Skincare',
    daysFromNow: 180,
    repeatCycle: 'none',
    reminderDays: [30, 7, 1, 0],
    icon: 'sparkles-outline',
    color: '#EC4899'
  },
  {
    id: 'eb-bill',
    label: 'EB Bill',
    name: 'Electricity Bill',
    category: 'Bills',
    daysFromNow: 30,
    repeatCycle: 'monthly',
    reminderDays: [7, 3, 1, 0],
    icon: 'flash-outline',
    color: '#F59E0B'
  },
  {
    id: 'wifi',
    label: 'Wi-Fi',
    name: 'Broadband Wi-Fi Bill',
    category: 'Bills',
    daysFromNow: 30,
    repeatCycle: 'monthly',
    reminderDays: [7, 3, 1, 0],
    icon: 'wifi-outline',
    color: '#D97706'
  },
  {
    id: 'gym',
    label: 'Gym Pass',
    name: 'Gym Membership',
    category: 'Fitness',
    daysFromNow: 30,
    repeatCycle: 'monthly',
    reminderDays: [7, 1, 0],
    icon: 'barbell-outline',
    color: '#16A34A'
  },
  {
    id: 'protein',
    label: 'Protein',
    name: 'Whey Protein Tub',
    category: 'Fitness',
    daysFromNow: 90,
    repeatCycle: 'none',
    reminderDays: [14, 7, 1, 0],
    icon: 'nutrition-outline',
    color: '#15803D'
  },
  {
    id: 'library',
    label: 'Library',
    name: 'Library Book Return',
    category: 'Education',
    daysFromNow: 14,
    repeatCycle: 'none',
    reminderDays: [3, 1, 0],
    icon: 'school-outline',
    color: '#4F46E5'
  },
  {
    id: 'recharge',
    label: 'Recharge',
    name: 'Mobile Recharge',
    category: 'Subscription',
    daysFromNow: 28,
    repeatCycle: 'monthly',
    reminderDays: [7, 3, 1, 0],
    icon: 'phone-portrait-outline',
    color: '#7C3AED'
  },
  {
    id: 'netflix',
    label: 'OTT Plan',
    name: 'Netflix Subscription',
    category: 'Subscription',
    daysFromNow: 30,
    repeatCycle: 'monthly',
    reminderDays: [7, 1, 0],
    icon: 'tv-outline',
    color: '#9333EA'
  },
  {
    id: 'bike-ins',
    label: 'Bike Ins.',
    name: 'Bike Insurance',
    category: 'Insurance',
    daysFromNow: 365,
    repeatCycle: 'yearly',
    reminderDays: [30, 14, 7, 1, 0],
    icon: 'shield-checkmark-outline',
    color: '#0D9488'
  },
  {
    id: 'puc',
    label: 'PUC / RC',
    name: 'Vehicle PUC Certificate',
    category: 'Vehicle',
    daysFromNow: 180,
    repeatCycle: 'yearly',
    reminderDays: [30, 7, 1, 0],
    icon: 'car-outline',
    color: '#0284C7'
  },
  {
    id: 'warranty',
    label: 'Warranty',
    name: 'Laptop Warranty',
    category: 'Warranty',
    daysFromNow: 365,
    repeatCycle: 'none',
    reminderDays: [30, 7, 1, 0],
    icon: 'laptop-outline',
    color: '#D97706'
  },
  {
    id: 'passport',
    label: 'Passport',
    name: 'Passport Renewal',
    category: 'Documents',
    daysFromNow: 365,
    repeatCycle: 'none',
    reminderDays: [30, 14, 7, 1, 0],
    icon: 'airplane-outline',
    color: '#2563EB'
  }
];

export const DATE_SHORTCUTS: Array<{ label: string; days: number }> = [
  { label: '+7 days', days: 7 },
  { label: '+1 mo', days: 30 },
  { label: '+3 mo', days: 90 },
  { label: '+6 mo', days: 180 },
  { label: '+1 yr', days: 365 }
];
