import { env } from '../config/env';
import { escapeHtml } from '../utils/mailer';
import { renderPage } from './layout';

export function renderResetPasswordForm(token: string, error?: string): string {
  const app = escapeHtml(env.APP_NAME);
  const errorHtml = error ? `<div class="alert alert-error">${escapeHtml(error)}</div>` : '';
  return renderPage(
    'Reset Password',
    `
    <h1>Reset Your ${app} Password</h1>
    <p class="meta">Choose a strong new password (at least 8 characters).</p>
    ${errorHtml}
    <form method="POST" action="/reset-password">
      <input type="hidden" name="token" value="${escapeHtml(token)}" />
      <label for="newPassword">New Password</label>
      <input type="password" id="newPassword" name="newPassword" minlength="8" maxlength="128" required />
      <label for="confirmPassword">Confirm New Password</label>
      <input type="password" id="confirmPassword" name="confirmPassword" minlength="8" maxlength="128" required />
      <button type="submit">Save New Password</button>
    </form>
    `
  );
}

export function renderResetPasswordResult(success: boolean, message: string): string {
  return renderPage(
    success ? 'Password Updated' : 'Reset Link Invalid',
    `
    <h1>${success ? 'Password Updated' : 'Reset Link Invalid'}</h1>
    <div class="alert ${success ? 'alert-success' : 'alert-error'}">${escapeHtml(message)}</div>
    <p>${success ? 'You can now open the UseWise app and sign in with your new password.' : 'Please return to the UseWise app and tap "Forgot password?" to request a fresh link.'}</p>
    `
  );
}
