import { env } from '../config/env';
import { escapeHtml } from '../utils/mailer';
import { renderPage } from './layout';

export function renderTermsPage(): string {
  const app = escapeHtml(env.APP_NAME);
  const support = escapeHtml(env.SUPPORT_EMAIL);
  return renderPage(
    'Terms of Service',
    `
    <h1>Terms of Service</h1>
    <p class="meta">Last updated: December 30, 2026</p>
    <p>By creating an account or using ${app}, you agree to these simple terms.</p>

    <h2>1. Using ${app}</h2>
    <p>${app} helps you track expiry and renewal dates and sends local reminders on your device. You are responsible for keeping your login credentials safe and entering accurate dates.</p>

    <h2>2. Reminder Disclaimer</h2>
    <p>Android battery-saving modes, disabled notification permissions, or device restarts can delay or prevent local notifications. Always verify critical deadlines such as medicines, passports, insurance policies, and vehicle papers directly with the issuing provider.</p>

    <h2>3. Acceptable Use</h2>
    <ul>
      <li>Do not upload illegal, harmful, or malicious content.</li>
      <li>Do not attempt to access another user's account or interfere with the API.</li>
    </ul>

    <h2>4. Your Content</h2>
    <p>You retain ownership of all item records, notes, and photos you save in ${app}. You can edit or delete them at any time.</p>

    <h2>5. Account Termination</h2>
    <p>You may delete your account anytime inside the app or via our <a href="/delete-account" style="color: var(--primary);">Account Deletion page</a>. We may suspend accounts that abuse or attack the service.</p>

    <h2>6. Changes &amp; Contact</h2>
    <p>We may update these terms as ${app} evolves. Questions? Contact <a href="mailto:${support}" style="color: var(--primary);">${support}</a>.</p>
    `
  );
}
