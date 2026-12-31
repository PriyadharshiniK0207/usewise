import { env } from '../config/env';
import { escapeHtml } from '../utils/mailer';

export function renderPage(title: string, bodyHtml: string): string {
  const safeTitle = escapeHtml(title);
  const safeAppName = escapeHtml(env.APP_NAME);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — ${safeAppName}</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f8fafc;
      --card: #ffffff;
      --text: #0f172a;
      --muted: #475569;
      --border: #e2e8f0;
      --primary: #0f766e;
      --primary-hover: #115e59;
      --danger: #b91c1c;
      --danger-hover: #991b1b;
      --success-bg: #ecfdf5;
      --success-text: #065f46;
      --error-bg: #fef2f2;
      --error-text: #991b1b;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0f172a;
        --card: #1e293b;
        --text: #f8fafc;
        --muted: #cbd5e1;
        --border: #334155;
        --primary: #14b8a6;
        --primary-hover: #2dd4bf;
        --danger: #ef4444;
        --danger-hover: #dc2626;
        --success-bg: #064e3b;
        --success-text: #d1fae5;
        --error-bg: #450a0a;
        --error-text: #fecaca;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
    }
    header {
      border-bottom: 1px solid var(--border);
      background: var(--card);
    }
    .nav {
      max-width: 780px;
      margin: 0 auto;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .brand {
      font-weight: 800;
      font-size: 18px;
      color: var(--primary);
      text-decoration: none;
    }
    nav a {
      color: var(--muted);
      text-decoration: none;
      margin-left: 16px;
      font-size: 14px;
      font-weight: 500;
    }
    nav a:hover { color: var(--primary); }
    main {
      max-width: 780px;
      margin: 28px auto;
      padding: 0 20px 48px;
    }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 28px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    }
    h1 { margin: 0 0 8px; font-size: 26px; line-height: 1.25; }
    h2 { margin: 24px 0 8px; font-size: 18px; }
    p, li { color: var(--muted); font-size: 15px; }
    ul { padding-left: 20px; }
    .meta { font-size: 13px; color: var(--muted); margin-bottom: 20px; }
    label { display: block; font-size: 14px; font-weight: 600; margin-bottom: 6px; margin-top: 16px; }
    input[type="email"], input[type="password"] {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: 10px;
      font-size: 15px;
      background: var(--bg);
      color: var(--text);
    }
    button, .btn {
      display: inline-block;
      margin-top: 20px;
      padding: 12px 22px;
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      background: var(--primary);
      color: #ffffff;
    }
    button:hover, .btn:hover { background: var(--primary-hover); }
    button.danger { background: var(--danger); }
    button.danger:hover { background: var(--danger-hover); }
    .alert {
      padding: 14px 16px;
      border-radius: 10px;
      margin-bottom: 16px;
      font-size: 14px;
    }
    .alert-success { background: var(--success-bg); color: var(--success-text); }
    .alert-error { background: var(--error-bg); color: var(--error-text); }
    footer {
      text-align: center;
      font-size: 13px;
      color: var(--muted);
      padding: 20px;
    }
    @media (max-width: 520px) {
      .card { padding: 20px; }
      nav a { margin-left: 0; margin-right: 14px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="nav">
      <a class="brand" href="/privacy">${safeAppName}</a>
      <nav>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/delete-account">Delete Account</a>
      </nav>
    </div>
  </header>
  <main>
    <div class="card">
      ${bodyHtml}
    </div>
  </main>
  <footer>
    &copy; ${new Date().getUTCFullYear()} ${safeAppName}. Questions? Contact <a href="mailto:${escapeHtml(env.SUPPORT_EMAIL)}" style="color: var(--primary);">${escapeHtml(env.SUPPORT_EMAIL)}</a>
  </footer>
</body>
</html>`;
}
