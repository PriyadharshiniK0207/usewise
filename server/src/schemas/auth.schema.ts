import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  .max(128, 'Password must be 128 characters or fewer.');

export const registerSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
      email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
      password: passwordSchema
    })
    .strict()
});

export const loginSchema = z.object({
  body: z
    .object({
      email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
      password: z.string().min(1, 'Password is required.').max(128)
    })
    .strict()
});

export const refreshSchema = z.object({
  body: z
    .object({
      refreshToken: z.string().min(1, 'Refresh token is required.')
    })
    .strict()
});

export const logoutSchema = z.object({
  body: z
    .object({
      refreshToken: z.string().min(1).optional()
    })
    .strict()
});

export const forgotPasswordSchema = z.object({
  body: z
    .object({
      email: z.string().trim().email('Please enter a valid email address.').toLowerCase()
    })
    .strict()
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      token: z.string().trim().min(10, 'Invalid or missing reset token.'),
      newPassword: passwordSchema
    })
    .strict()
});
