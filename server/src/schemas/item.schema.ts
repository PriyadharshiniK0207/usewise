import { z } from 'zod';
import {
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  MAX_PHOTO_DATA_URI_LENGTH,
  REPEAT_CYCLES
} from '../constants/item';
import { isValidDateOnlyString } from '../utils/dates';
import { reminderDaysSchema } from './user.schema';

const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid item ID.');

const dateOnlySchema = z
  .string()
  .trim()
  .refine(isValidDateOnlyString, 'Date must be a valid calendar date in YYYY-MM-DD format.');

const photoDataUriSchema = z
  .string()
  .max(MAX_PHOTO_DATA_URI_LENGTH, 'Photo is too large. Please choose a smaller image (max ~350 KB).')
  .regex(
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/,
    'Photo must be a valid JPEG, PNG, or WebP image.'
  );

export const itemIdParamSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  query: z
    .object({
      today: dateOnlySchema.optional()
    })
    .optional()
});

export const dashboardQuerySchema = z.object({
  query: z.object({
    today: dateOnlySchema.optional(),
    limit: z.coerce.number().int().min(1).max(50).default(10)
  })
});

export const listItemsQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(120).optional(),
    category: z.enum(ITEM_CATEGORIES).optional(),
    status: z.enum(ITEM_STATUSES).optional(),
    sortBy: z.enum(['expiryDate', 'name', 'price', 'createdAt']).default('expiryDate'),
    sortOrder: z.enum(['asc', 'desc']).default('asc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    today: dateOnlySchema.optional()
  })
});

export const createItemSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1, 'Item name is required.').max(120),
      category: z.enum(ITEM_CATEGORIES),
      expiryDate: dateOnlySchema,
      notes: z.string().trim().max(1000).optional().default(''),
      photo: photoDataUriSchema.nullable().optional(),
      price: z.number().finite().min(0, 'Price cannot be negative.').max(10_000_000).nullable().optional(),
      currency: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{3}$/, 'Currency must be a 3-letter ISO code (e.g., USD, INR).')
        .optional(),
      repeatCycle: z.enum(REPEAT_CYCLES).optional().default('none'),
      reminderDays: reminderDaysSchema.optional(),
      notificationsEnabled: z.boolean().optional().default(true),
      today: dateOnlySchema.optional()
    })
    .strict()
});

export const updateItemSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      name: z.string().trim().min(1, 'Item name cannot be empty.').max(120).optional(),
      category: z.enum(ITEM_CATEGORIES).optional(),
      expiryDate: dateOnlySchema.optional(),
      notes: z.string().trim().max(1000).optional(),
      photo: photoDataUriSchema.nullable().optional(),
      price: z.number().finite().min(0, 'Price cannot be negative.').max(10_000_000).nullable().optional(),
      currency: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{3}$/, 'Currency must be a 3-letter ISO code (e.g., USD, INR).')
        .optional(),
      repeatCycle: z.enum(REPEAT_CYCLES).optional(),
      reminderDays: reminderDaysSchema.optional(),
      notificationsEnabled: z.boolean().optional(),
      today: dateOnlySchema.optional()
    })
    .strict()
    .refine(
      (data) =>
        Object.keys(data).some((key) => key !== 'today'),
      { message: 'Provide at least one field to update.' }
    )
});

export const renewItemSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      newExpiryDate: dateOnlySchema.optional(),
      pricePaid: z.number().finite().min(0).max(10_000_000).nullable().optional(),
      note: z.string().trim().max(300).optional().default(''),
      today: dateOnlySchema.optional()
    })
    .strict()
});
