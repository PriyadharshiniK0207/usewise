import { z } from 'zod';
import { THEME_OPTIONS } from '../constants/item';

export const reminderDaysSchema = z
  .array(z.number().int().min(0).max(365))
  .max(6, 'You can set up to 6 reminder days.')
  .transform((days) => Array.from(new Set(days)).sort((a, b) => b - a));

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80).optional(),
      preferences: z
        .object({
          theme: z.enum(THEME_OPTIONS).optional(),
          notificationHour: z.number().int().min(0).max(23).optional(),
          notificationMinute: z.number().int().min(0).max(59).optional(),
          defaultReminderDays: reminderDaysSchema.optional()
        })
        .strict()
        .optional()
    })
    .strict()
    .refine((data) => data.name !== undefined || data.preferences !== undefined, {
      message: 'Provide at least one field to update.'
    })
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1, 'Current password is required.').max(128),
      newPassword: z
        .string()
        .min(8, 'New password must be at least 8 characters long.')
        .max(128, 'New password must be 128 characters or fewer.')
    })
    .strict()
});

export const deleteAccountSchema = z.object({
  body: z
    .object({
      password: z.string().min(1, 'Please confirm your password to delete your account.').max(128)
    })
    .strict()
});
