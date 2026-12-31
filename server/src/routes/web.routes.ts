import express, { Router } from 'express';
import { z } from 'zod';
import { webFormRateLimiter } from '../middleware/rateLimit';
import * as authService from '../services/auth.service';
import * as userService from '../services/user.service';
import {
  renderDeleteAccountConfirmPage,
  renderDeleteAccountRequestPage,
  renderDeleteAccountResultPage
} from '../views/deleteAccount';
import { renderLandingPage } from '../views/landing';
import { renderPrivacyPolicyPage } from '../views/privacy';
import { renderResetPasswordForm, renderResetPasswordResult } from '../views/resetPassword';
import { renderTermsPage } from '../views/terms';

const router = Router();
router.use(express.urlencoded({ extended: false, limit: '16kb' }));

router.get('/', (_req, res) => {
  res.type('html').send(renderLandingPage());
});

router.get('/privacy', (_req, res) => {
  res.type('html').send(renderPrivacyPolicyPage());
});

router.get('/terms', (_req, res) => {
  res.type('html').send(renderTermsPage());
});

router.get('/delete-account', (_req, res) => {
  res.type('html').send(renderDeleteAccountRequestPage());
});

router.post('/delete-account/request', webFormRateLimiter, async (req, res) => {
  const emailSchema = z.string().trim().email();
  const parsed = emailSchema.safeParse(req.body?.email);
  if (!parsed.success) {
    res
      .status(400)
      .type('html')
      .send(renderDeleteAccountRequestPage({ error: 'Please enter a valid email address.' }));
    return;
  }

  try {
    await userService.requestWebAccountDeletion(parsed.data);
  } catch (error) {
    console.error('[Web Delete Request Error]', error);
  }

  res.type('html').send(
    renderDeleteAccountRequestPage({
      message:
        'If an account matches that email, we sent a confirmation link. Please check your inbox and follow the link to finish deleting your account.'
    })
  );
});

router.get('/delete-account/confirm', async (req, res) => {
  const token = typeof req.query.token === 'string' ? req.query.token : '';
  const check = await userService.verifyDeletionToken(token);
  if (!check.valid || !check.email) {
    res
      .status(400)
      .type('html')
      .send(
        renderDeleteAccountResultPage(
          false,
          'This deletion link is invalid or has expired. Please submit a new request.'
        )
      );
    return;
  }

  res.type('html').send(renderDeleteAccountConfirmPage(token, check.email));
});

router.post('/delete-account/confirm', webFormRateLimiter, async (req, res) => {
  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  const deleted = await userService.confirmWebAccountDeletion(token);
  if (!deleted) {
    res
      .status(400)
      .type('html')
      .send(
        renderDeleteAccountResultPage(
          false,
          'This deletion link is invalid, expired, or has already been used.'
        )
      );
    return;
  }

  res
    .type('html')
    .send(
      renderDeleteAccountResultPage(
        true,
        'Your account and all associated items, photos, and renewal history have been permanently deleted.'
      )
    );
});

router.get('/reset-password', async (req, res) => {
  const token = typeof req.query.token === 'string' ? req.query.token : '';
  const valid = await authService.verifyResetToken(token);
  if (!valid) {
    res
      .status(400)
      .type('html')
      .send(
        renderResetPasswordResult(
          false,
          'This password reset link is invalid or has expired.'
        )
      );
    return;
  }

  res.type('html').send(renderResetPasswordForm(token));
});

router.post('/reset-password', webFormRateLimiter, async (req, res) => {
  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const confirmPassword =
    typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

  if (newPassword.length < 8 || newPassword.length > 128) {
    res
      .status(400)
      .type('html')
      .send(renderResetPasswordForm(token, 'Password must be between 8 and 128 characters.'));
    return;
  }
  if (newPassword !== confirmPassword) {
    res
      .status(400)
      .type('html')
      .send(renderResetPasswordForm(token, 'Passwords do not match. Please try again.'));
    return;
  }

  try {
    await authService.resetPasswordWithToken(token, newPassword);
    res
      .type('html')
      .send(
        renderResetPasswordResult(
          true,
          'Your password has been updated and all old sessions have been signed out.'
        )
      );
  } catch {
    res
      .status(400)
      .type('html')
      .send(
        renderResetPasswordResult(
          false,
          'This password reset link is invalid or has expired.'
        )
      );
  }
});

export default router;
