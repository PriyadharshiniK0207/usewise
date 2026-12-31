import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { User, IUser } from '../models/User';
import { RefreshToken } from '../models/RefreshToken';
import { ApiError } from '../utils/apiError';
import { buildPasswordResetEmail, sendEmail } from '../utils/mailer';
import {
  generateOpaqueToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from '../utils/tokens';

const BCRYPT_ROUNDS = process.env.NODE_ENV === 'test' ? 4 : 12;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export function serializeUser(user: IUser) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    preferences: {
      theme: user.preferences.theme,
      notificationHour: user.preferences.notificationHour,
      notificationMinute: user.preferences.notificationMinute,
      defaultReminderDays: [...user.preferences.defaultReminderDays]
    },
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export async function issueTokenPair(user: Pick<IUser, '_id' | 'tokenVersion'>) {
  const userId = user._id.toString();
  const accessToken = signAccessToken(userId, user.tokenVersion);
  const refresh = signRefreshToken(userId, user.tokenVersion);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: refresh.tokenHash,
    expiresAt: refresh.expiresAt
  });

  return {
    accessToken,
    refreshToken: refresh.token
  };
}

export async function registerUser(input: { name: string; email: string; password: string }) {
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw ApiError.conflict('An account with this email already exists.', 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash
  });

  const tokens = await issueTokenPair(user);
  return { user: serializeUser(user), ...tokens };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const tokens = await issueTokenPair(user);
  return { user: serializeUser(user), ...tokens };
}

export async function rotateRefreshToken(rawRefreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw ApiError.unauthorized('Your session expired. Please sign in again.', 'REFRESH_INVALID');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const stored = await RefreshToken.findOne({ tokenHash });

  if (!stored || stored.revokedAt || stored.expiresAt.getTime() <= Date.now()) {
    // Possible reuse attack: if a revoked token is presented again, revoke all user tokens
    if (stored && stored.revokedAt) {
      await RefreshToken.updateMany(
        { userId: stored.userId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }
    throw ApiError.unauthorized('Your session is no longer valid. Please sign in again.', 'REFRESH_REVOKED');
  }

  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.tokenVersion) {
    stored.revokedAt = new Date();
    await stored.save();
    throw ApiError.unauthorized('Your session is no longer valid. Please sign in again.', 'REFRESH_INVALID');
  }

  const nextAccessToken = signAccessToken(user._id.toString(), user.tokenVersion);
  const nextRefresh = signRefreshToken(user._id.toString(), user.tokenVersion);

  stored.revokedAt = new Date();
  stored.replacedByTokenHash = nextRefresh.tokenHash;
  await stored.save();

  await RefreshToken.create({
    userId: user._id,
    tokenHash: nextRefresh.tokenHash,
    expiresAt: nextRefresh.expiresAt
  });

  return {
    accessToken: nextAccessToken,
    refreshToken: nextRefresh.token
  };
}

export async function logoutUser(rawRefreshToken?: string): Promise<void> {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await RefreshToken.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpiresAt');
  if (!user) {
    // Always return quietly so attackers cannot probe registered emails
    return;
  }

  const { rawToken, tokenHash } = generateOpaqueToken();
  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await user.save();

  const resetUrl = `${env.PUBLIC_BASE_URL.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const mail = buildPasswordResetEmail(resetUrl, user.name);
  await sendEmail({ to: user.email, ...mail });
}

export async function verifyResetToken(rawToken: string): Promise<boolean> {
  if (!rawToken || rawToken.length < 10) return false;
  const tokenHash = hashToken(rawToken);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() }
  })
    .select('_id')
    .lean();
  return Boolean(user);
}

export async function resetPasswordWithToken(rawToken: string, newPassword: string): Promise<void> {
  const tokenHash = hashToken(rawToken);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() }
  }).select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw ApiError.badRequest(
      'This password reset link is invalid or has expired. Please request a new one.',
      undefined,
      'RESET_TOKEN_INVALID'
    );
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.tokenVersion += 1;
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  await user.save();

  await RefreshToken.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}
