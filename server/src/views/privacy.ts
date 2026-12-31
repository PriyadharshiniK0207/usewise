import { env } from '../config/env';
import { escapeHtml } from '../utils/mailer';
import { renderPage } from './layout';

export function renderPrivacyPolicyPage(): string {
  const app = escapeHtml(env.APP_NAME);
  const support = escapeHtml(env.SUPPORT_EMAIL);
  return renderPage(
    'Privacy Policy',
    `
    <h1>Privacy Policy</h1>
    <p class="meta">Last updated: December 30, 2026</p>
    <p>${app} ("we", "our", "us") respects your privacy. This policy explains what information the ${app} Android app and API collect, how we use it, and how you can delete it.</p>

    <h2>1. Information We Collect</h2>
    <ul>
      <li><strong>Account information:</strong> your name, email address, and a securely hashed password (we never store plain-text passwords).</li>
      <li><strong>Tracked items:</strong> item names, categories, expiry/renewal dates, notes, optional prices, repeat cycles, reminder settings, renewal history, and optional photos you choose to attach.</li>
      <li><strong>App preferences:</strong> theme choice (light, dark, or system), default reminder days, and preferred notification time.</li>
    </ul>

    <h2>2. What We Do Not Collect</h2>
    <ul>
      <li>We do <strong>not</strong> sell your personal data or show third-party ads.</li>
      <li>We do <strong>not</strong> collect location, contacts, microphone recordings, SMS messages, or advertising IDs.</li>
      <li>We do <strong>not</strong> request broad media-library permissions; photos use Android's system photo picker (and the camera only when you choose "Take Photo").</li>
    </ul>

    <h2>3. How Reminders Work</h2>
    <p>All expiry and renewal reminders are scheduled <strong>locally on your device</strong> using Android notifications. Your device does not send notification schedules to third-party push servers.</p>

    <h2>4. How We Protect Your Data</h2>
    <ul>
      <li>All traffic between the mobile app and our backend uses HTTPS encryption in production.</li>
      <li>Passwords are hashed using bcrypt.</li>
      <li>Authentication tokens are stored inside Android's encrypted Keystore via Expo SecureStore.</li>
      <li>Every API request checks that you can access only your own data.</li>
    </ul>

    <h2>5. Deleting Your Account &amp; Data</h2>
    <p>You can permanently delete your account, profile, items, photos, renewal history, and sessions at any time:</p>
    <ul>
      <li><strong>Inside the app:</strong> go to <em>Settings &rarr; Delete Account</em> and confirm with your password.</li>
      <li><strong>On the web:</strong> visit our <a href="/delete-account" style="color: var(--primary);">Account Deletion page</a> and verify your request by email.</li>
    </ul>

    <h2>6. Data Retention</h2>
    <p>We keep your data only while your account is active. When you delete an item or your account, the corresponding records are permanently removed from our active database immediately.</p>

    <h2>7. Contact Us</h2>
    <p>If you have privacy questions or data requests, email us at <a href="mailto:${support}" style="color: var(--primary);">${support}</a>.</p>
    `
  );
}
