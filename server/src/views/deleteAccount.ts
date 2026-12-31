import { env } from '../config/env';
import { escapeHtml } from '../utils/mailer';
import { renderPage } from './layout';

export function renderDeleteAccountRequestPage(options?: {
  message?: string;
  error?: string;
}): string {
  const app = escapeHtml(env.APP_NAME);
  const messageHtml = options?.message
    ? `<div class="alert alert-success">${escapeHtml(options.message)}</div>`
    : '';
  const errorHtml = options?.error
    ? `<div class="alert alert-error">${escapeHtml(options.error)}</div>`
    : '';

  return renderPage(
    'Delete Account',
    `
    <h1>Delete Your ${app} Account</h1>
    <p class="meta">Permanent account and data removal</p>
    ${messageHtml}
    ${errorHtml}
    <p>Enter the email address linked to your ${app} account. We will send you a confirmation link before anything is deleted.</p>
    <p><strong>What gets deleted immediately when confirmed:</strong></p>
    <ul>
      <li>Your user profile and email address</li>
      <li>All tracked items, notes, prices, and optional photos</li>
      <li>All renewal history entries and active sign-in sessions</li>
    </ul>
    <form method="POST" action="/delete-account/request">
      <label for="email">Account Email</label>
      <input type="email" id="email" name="email" placeholder="you@example.com" required />
      <button type="submit" class="danger">Send Confirmation Email</button>
    </form>
    <p style="margin-top: 20px; font-size: 13px;">Tip: If you still have the app installed, you can delete your account instantly from <em>Settings &rarr; Delete Account</em>.</p>
    `
  );
}

export function renderDeleteAccountConfirmPage(token: string, email: string): string {
  const app = escapeHtml(env.APP_NAME);
  return renderPage(
    'Confirm Account Deletion',
    `
    <h1>Confirm Account Deletion</h1>
    <p>You are about to permanently delete the ${app} account <strong>${escapeHtml(email)}</strong> and all associated items, photos, and history.</p>
    <div class="alert alert-error"><strong>Warning:</strong> This action cannot be undone.</div>
    <form method="POST" action="/delete-account/confirm">
      <input type="hidden" name="token" value="${escapeHtml(token)}" />
      <button type="submit" class="danger">Permanently Delete My Account</button>
    </form>
    `
  );
}

export function renderDeleteAccountResultPage(success: boolean, message: string): string {
  return renderPage(
    success ? 'Account Deleted' : 'Link Invalid or Expired',
    `
    <h1>${success ? 'Account Deleted' : 'Unable to Delete Account'}</h1>
    <div class="alert ${success ? 'alert-success' : 'alert-error'}">${escapeHtml(message)}</div>
    <a class="btn" href="/delete-account">Back to Deletion Page</a>
    `
  );
}
