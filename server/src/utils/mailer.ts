import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../config/env';

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

let cachedTransporter: Transporter | null = null;
let customSenderForTests: ((email: OutgoingEmail) => Promise<void>) | null = null;

/** Allows automated tests to capture outgoing emails without an SMTP server. */
export function setEmailSenderForTests(sender: ((email: OutgoingEmail) => Promise<void>) | null): void {
  customSenderForTests = sender;
}

function getTransporter(): Transporter | null {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS
      }
    });
  }
  return cachedTransporter;
}

export async function sendEmail(email: OutgoingEmail): Promise<void> {
  if (customSenderForTests) {
    await customSenderForTests(email);
    return;
  }

  const transporter = getTransporter();
  if (!transporter) {
    if (env.NODE_ENV === 'production') {
      throw new Error('SMTP email service is not configured.');
    }
    // Helpful local development preview when SMTP credentials have not been added yet
    console.log(`[DEV EMAIL] To: ${email.to}\nSubject: ${email.subject}\n${email.text}\n`);
    return;
  }

  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to: email.to,
    subject: email.subject,
    text: email.text,
    html: email.html
  });
}

export function buildPasswordResetEmail(resetUrl: string, userName: string): {
  subject: string;
  text: string;
  html: string;
} {
  const safeName = escapeHtml(userName);
  const safeUrl = escapeHtml(resetUrl);
  return {
    subject: `Reset your ${env.APP_NAME} password`,
    text: `Hi ${userName},\n\nWe received a request to reset your ${env.APP_NAME} password.\nOpen this link within 30 minutes to choose a new password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin: 0 0 12px; color: #0f766e;">${escapeHtml(env.APP_NAME)}</h2>
        <p>Hi ${safeName},</p>
        <p>We received a request to reset your password. Click the button below within <strong>30 minutes</strong> to set a new password:</p>
        <p style="margin: 24px 0;">
          <a href="${safeUrl}" style="background-color: #0f766e; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600;">Reset Password</a>
        </p>
        <p style="font-size: 13px; color: #475569;">If the button doesn't work, copy and paste this link into your browser:<br />${safeUrl}</p>
        <p style="font-size: 13px; color: #64748b;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `
  };
}

export function buildAccountDeletionEmail(confirmUrl: string, userName: string): {
  subject: string;
  text: string;
  html: string;
} {
  const safeName = escapeHtml(userName);
  const safeUrl = escapeHtml(confirmUrl);
  return {
    subject: `Confirm deletion of your ${env.APP_NAME} account`,
    text: `Hi ${userName},\n\nWe received a request to permanently delete your ${env.APP_NAME} account and all tracked items.\nOpen this link within 24 hours to confirm:\n${confirmUrl}\n\nIf you did not make this request, ignore this email and your account will remain safe.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin: 0 0 12px; color: #b91c1c;">${escapeHtml(env.APP_NAME)} Account Deletion</h2>
        <p>Hi ${safeName},</p>
        <p>We received a request to permanently delete your account and all saved items, photos, and renewal history.</p>
        <p style="margin: 24px 0;">
          <a href="${safeUrl}" style="background-color: #b91c1c; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600;">Review &amp; Confirm Deletion</a>
        </p>
        <p style="font-size: 13px; color: #475569;">This link expires in 24 hours. Nothing is deleted until you click the final confirm button on that page.</p>
        <p style="font-size: 13px; color: #64748b;">If you did not make this request, safely ignore this email.</p>
      </div>
    `
  };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
