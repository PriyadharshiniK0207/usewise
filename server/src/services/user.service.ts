import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { DeletionRequest } from '../models/DeletionRequest';
import { Item } from '../models/Item';
import { RefreshToken } from '../models/RefreshToken';
import { User } from '../models/User';
import { ApiError } from '../utils/apiError';
import { buildAccountDeletionEmail, sendEmail } from '../utils/mailer';
import { generateOpaqueToken, hashToken } from '../utils/tokens';
import { issueTokenPair, serializeUser } from './auth.service';

const BCRYPT_ROUNDS = process.env.NODE_ENV === 'test' ? 4 : 12;
const DELETION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export async function getUserProfile(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User account not found.');
  return serializeUser(user);
}

export async function updateUserProfile(
  userId: string,
  updates: {
    name?: string;
    preferences?: {
      theme?: 'system' | 'light' | 'dark';
      notificationHour?: number;
      notificationMinute?: number;
      defaultReminderDays?: number[];
    };
  }
) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User account not found.');

  if (updates.name !== undefined) {
    user.name = updates.name;
  }
  if (updates.preferences) {
    if (updates.preferences.theme !== undefined) {
      user.preferences.theme = updates.preferences.theme;
    }
    if (updates.preferences.notificationHour !== undefined) {
      user.preferences.notificationHour = updates.preferences.notificationHour;
    }
    if (updates.preferences.notificationMinute !== undefined) {
      user.preferences.notificationMinute = updates.preferences.notificationMinute;
    }
    if (updates.preferences.defaultReminderDays !== undefined) {
      user.preferences.defaultReminderDays = updates.preferences.defaultReminderDays;
    }
  }

  await user.save();
  return serializeUser(user);
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw ApiError.notFound('User account not found.');

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw ApiError.unauthorized('Your current password is incorrect.', 'INVALID_PASSWORD');
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.tokenVersion += 1;
  await user.save();

  await RefreshToken.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  const tokens = await issueTokenPair(user);
  return { user: serializeUser(user), ...tokens };
}

/** Permanently deletes a user and every single item, photo, history, and token belonging to them. */
export async function permanentlyDeleteUserData(userId: string): Promise<void> {
  await Promise.all([
    Item.deleteMany({ userId }),
    RefreshToken.deleteMany({ userId }),
    User.deleteOne({ _id: userId })
  ]);
}

export async function deleteAccountWithPassword(userId: string, password: string): Promise<void> {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw ApiError.notFound('User account not found.');

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw ApiError.unauthorized('Incorrect password. Your account was not deleted.', 'INVALID_PASSWORD');
  }

  await permanentlyDeleteUserData(userId);
}

export async function requestWebAccountDeletion(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalized }).lean();
  if (!user) {
    // Generic response prevents email enumeration
    return;
  }

  const { rawToken, tokenHash } = generateOpaqueToken();
  await DeletionRequest.create({
    email: normalized,
    tokenHash,
    status: 'pending',
    expiresAt: new Date(Date.now() + DELETION_TOKEN_TTL_MS)
  });

  const confirmUrl = `${env.PUBLIC_BASE_URL.replace(/\/$/, '')}/delete-account/confirm?token=${encodeURIComponent(rawToken)}`;
  const mail = buildAccountDeletionEmail(confirmUrl, user.name);
  await sendEmail({ to: user.email, ...mail });
}

export async function verifyDeletionToken(rawToken: string): Promise<{ valid: boolean; email?: string }> {
  if (!rawToken || rawToken.length < 10) return { valid: false };
  const tokenHash = hashToken(rawToken);
  const request = await DeletionRequest.findOne({
    tokenHash,
    status: 'pending',
    expiresAt: { $gt: new Date() }
  }).lean();

  if (!request) return { valid: false };
  return { valid: true, email: request.email };
}

export async function confirmWebAccountDeletion(rawToken: string): Promise<boolean> {
  if (!rawToken || rawToken.length < 10) return false;
  const tokenHash = hashToken(rawToken);
  const request = await DeletionRequest.findOne({
    tokenHash,
    status: 'pending',
    expiresAt: { $gt: new Date() }
  });

  if (!request) return false;

  const user = await User.findOne({ email: request.email }).lean();
  if (user) {
    await permanentlyDeleteUserData(user._id.toString());
  }

  request.status = 'completed';
  request.completedAt = new Date();
  await request.save();
  return true;
}
