import { env } from '../config/env';
import { escapeHtml } from '../utils/mailer';

/**
 * Stunning, modern, animated UseWise Product Landing Website served at GET /
 * Designed to showcase features, categories, live interactive theme switching,
 * phone mockup preview, smooth hover effects, scroll reveals, and Play Store CTA.
 */
export function renderLandingPage(): string {
  const app = escapeHtml(env.APP_NAME);
  const support = escapeHtml(env.SUPPORT_EMAIL);
  const year = new Date().getUTCFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${app} — Smart Expiry &amp; Renewal Tracker</title>
  <meta name="description" content="Track food, medicine, skincare, documents, insurance, bills, subscriptions, warranties & vehicle papers with timely smart reminders before anything expires." />
  <style>
    :root {
      --primary: #0D9488;
      --primary-2: #10B981;
      --primary-dark: #064E4A;
      --glow: rgba(13, 148, 136, 0.35);
      --bg: #071116;
      --bg-2: #0C1B22;
      --card: rgba(16, 32, 40, 0.72);
      --card-border: rgba(255, 255, 255, 0.10);
      --text: #F4FAFC;
      --muted: #A1BCC5;
      --safe: #34D399;
      --warn: #FBBF24;
      --danger: #F87171;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      overflow-x: hidden;
      line-height: 1.6;
    }

    /* Animated Ambient Background Orbs */
    .bg-mesh {
      position: fixed;
      inset: 0;
      z-index: -1;
      overflow: hidden;
      pointer-events: none;
    }
    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(95px);
      opacity: 0.42;
      animation: drift 16s ease-in-out infinite alternate;
      transition: background 0.6s ease;
    }
    .orb-1 { width: 520px; height: 520px; background: var(--primary); top: -180px; left: -120px; }
    .orb-2 { width: 460px; height: 460px; background: var(--primary-2); bottom: -160px; right: -100px; animation-delay: -6s; }
    .orb-3 { width: 320px; height: 320px; background: #38BDF8; top: 45%; left: 55%; opacity: 0.18; animation-delay: -10s; }

    @keyframes drift {
      0% { transform: translate(0, 0) scale(1); }
      100% { transform: translate(42px, 32px) scale(1.1); }
    }

    /* Navbar */
    header {
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      background: rgba(7, 17, 22, 0.72);
      border-bottom: 1px solid var(--card-border);
    }
    .nav {
      max-width: 1180px;
      margin: 0 auto;
      padding: 15px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text);
      font-weight: 900;
      font-size: 20px;
      letter-spacing: -0.3px;
    }
    .brand-icon {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary), var(--primary-2));
      display: grid;
      place-items: center;
      box-shadow: 0 8px 20px var(--glow);
      transition: transform 0.3s ease;
    }
    .brand:hover .brand-icon { transform: rotate(-8deg) scale(1.08); }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    .nav-links a {
      color: var(--muted);
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      position: relative;
      transition: color 0.25s ease;
    }
    .nav-links a::after {
      content: '';
      position: absolute;
      left: 0;
      bottom: -5px;
      width: 0;
      height: 2px;
      border-radius: 2px;
      background: linear-gradient(90deg, var(--primary), var(--primary-2));
      transition: width 0.28s ease;
    }
    .nav-links a:hover { color: #fff; }
    .nav-links a:hover::after { width: 100%; }
    .nav-cta {
      padding: 10px 18px;
      border-radius: 999px;
      background: linear-gradient(135deg, var(--primary), var(--primary-2));
      color: #fff !important;
      font-weight: 800 !important;
      box-shadow: 0 6px 18px var(--glow);
      transition: transform 0.25s ease, box-shadow 0.25s ease !important;
    }
    .nav-cta::after { display: none !important; }
    .nav-cta:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 12px 26px var(--glow); }

    /* Containers */
    .container { max-width: 1180px; margin: 0 auto; padding: 0 24px; }

    /* Hero */
    .hero {
      padding: 78px 0 84px;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 48px;
      align-items: center;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(255,255,255,0.07);
      border: 1px solid var(--card-border);
      font-size: 12.5px;
      font-weight: 700;
      color: var(--primary-2);
      margin-bottom: 20px;
      backdrop-filter: blur(8px);
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--primary-2);
      box-shadow: 0 0 0 0 var(--glow);
      animation: pulse 1.9s infinite;
    }
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 var(--glow); }
      70% { box-shadow: 0 0 0 10px rgba(16,185,129,0); }
      100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); }
    }
    h1 {
      font-size: clamp(38px, 5vw, 60px);
      line-height: 1.07;
      font-weight: 900;
      letter-spacing: -1.4px;
      margin-bottom: 20px;
    }
    .gradient-text {
      background: linear-gradient(110deg, var(--primary-2), #5EEAD4, #FDE68A, var(--primary));
      background-size: 260% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: shimmer 6s ease infinite;
    }
    @keyframes shimmer {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
    .hero p {
      font-size: 17px;
      color: var(--muted);
      max-width: 540px;
      margin-bottom: 30px;
    }
    .btn-group {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 30px;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 15px 28px;
      border-radius: 16px;
      background: linear-gradient(135deg, var(--primary), var(--primary-2));
      color: #fff;
      font-size: 15.5px;
      font-weight: 800;
      text-decoration: none;
      box-shadow: 0 12px 30px var(--glow);
      transition: transform 0.25s cubic-bezier(.22,1,.36,1), box-shadow 0.25s ease;
      border: none;
      cursor: pointer;
    }
    .btn-primary:hover { transform: translateY(-4px) scale(1.03); box-shadow: 0 18px 40px var(--glow); }
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 15px 24px;
      border-radius: 16px;
      background: rgba(255,255,255,0.06);
      border: 1px solid var(--card-border);
      color: var(--text);
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      transition: background 0.25s ease, transform 0.25s ease, border-color 0.25s ease;
    }
    .btn-ghost:hover {
      background: rgba(255,255,255,0.12);
      border-color: var(--primary-2);
      transform: translateY(-3px);
    }

    /* Live Interactive Theme Switcher Bar */
    .theme-bar {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 9px 14px;
      border-radius: 999px;
      background: rgba(255,255,255,0.05);
      border: 1px solid var(--card-border);
    }
    .theme-bar span { font-size: 12px; color: var(--muted); font-weight: 700; }
    .swatch {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid rgba(255,255,255,0.25);
      cursor: pointer;
      transition: transform 0.22s ease, border-color 0.22s ease;
    }
    .swatch:hover { transform: scale(1.25); }
    .swatch.active { border-color: #fff; transform: scale(1.18); box-shadow: 0 0 12px currentColor; }

    /* Interactive Floating Phone Mockup */
    .phone-stage {
      display: flex;
      justify-content: center;
      position: relative;
      perspective: 1200px;
    }
    .phone {
      width: 300px;
      border-radius: 42px;
      background: #0C171C;
      border: 7px solid #1E323C;
      padding: 14px;
      box-shadow: 0 36px 80px rgba(0,0,0,0.6), 0 0 50px var(--glow);
      animation: floatPhone 5s ease-in-out infinite;
      transition: transform 0.4s ease, box-shadow 0.4s ease;
      position: relative;
    }
    .phone:hover {
      animation-play-state: paused;
      transform: rotateY(-6deg) rotateX(4deg) translateY(-8px);
    }
    @keyframes floatPhone {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-14px); }
    }
    .notch {
      width: 96px;
      height: 16px;
      background: #050B0E;
      border-radius: 999px;
      margin: 0 auto 12px;
    }
    .screen {
      border-radius: 28px;
      overflow: hidden;
      background: #F4F7F8;
      color: #0B1B21;
    }
    .screen-hero {
      background: linear-gradient(135deg, var(--primary-dark), var(--primary), var(--primary-2));
      padding: 18px 16px 26px;
      color: #fff;
      transition: background 0.5s ease;
    }
    .screen-hero-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ring-mini {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      border: 5px solid rgba(255,255,255,0.28);
      border-top-color: #FCD34D;
      border-right-color: #6EE7B7;
      display: grid;
      place-items: center;
      font-size: 13px;
      font-weight: 900;
    }
    .screen-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      padding: 0 12px;
      margin-top: -16px;
    }
    .s-card {
      background: #fff;
      border-radius: 14px;
      padding: 9px 6px;
      text-align: center;
      box-shadow: 0 6px 14px rgba(0,0,0,0.08);
    }
    .s-card b { display: block; font-size: 18px; line-height: 1.1; }
    .s-card small { font-size: 10px; font-weight: 700; color: #64748B; }
    .screen-list { padding: 12px; display: flex; flex-direction: column; gap: 8px; }
    .m-item {
      background: #fff;
      border-radius: 14px;
      padding: 10px;
      display: flex;
      align-items: center;
      gap: 9px;
      box-shadow: 0 3px 10px rgba(0,0,0,0.05);
      border-left: 4px solid var(--safe);
      transition: transform 0.2s ease;
    }
    .m-item:hover { transform: translateX(4px); }
    .m-item.warn { border-left-color: #F59E0B; }
    .m-item.danger { border-left-color: #EF4444; }
    .m-dot {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      font-size: 16px;
      background: #F1F5F9;
    }
    .m-info { flex: 1; }
    .m-info b { display: block; font-size: 12px; color: #0F172A; }
    .m-info small { font-size: 10px; color: #64748B; }
    .m-pill {
      font-size: 9.5px;
      font-weight: 800;
      padding: 3px 7px;
      border-radius: 999px;
      background: #D1FAE5;
      color: #059669;
    }
    .m-pill.warn { background: #FEF3C7; color: #B45309; }
    .m-pill.danger { background: #FEE2E2; color: #DC2626; }

    /* Floating glass callouts around phone */
    .float-chip {
      position: absolute;
      padding: 10px 14px;
      border-radius: 16px;
      background: rgba(12, 27, 34, 0.88);
      backdrop-filter: blur(14px);
      border: 1px solid rgba(255,255,255,0.14);
      font-size: 12px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 14px 30px rgba(0,0,0,0.4);
      animation: bob 4s ease-in-out infinite;
    }
    .fc-1 { top: 46px; left: -12px; }
    .fc-2 { bottom: 68px; right: -14px; animation-delay: -2s; }
    @keyframes bob {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-9px); }
    }

    /* Sections */
    section { padding: 78px 0; }
    .sec-head { text-align: center; max-width: 650px; margin: 0 auto 48px; }
    .sec-kicker {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 1.8px;
      color: var(--primary-2);
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .sec-head h2 {
      font-size: clamp(28px, 3.6vw, 42px);
      font-weight: 900;
      letter-spacing: -0.8px;
      margin-bottom: 12px;
    }
    .sec-head p { color: var(--muted); font-size: 16px; }

    /* Stats Strip */
    .stats-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;
      margin-top: -10px;
      margin-bottom: 30px;
    }
    .stat-box {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 22px;
      padding: 24px;
      text-align: center;
      backdrop-filter: blur(12px);
      transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
    }
    .stat-box:hover {
      transform: translateY(-6px);
      border-color: var(--primary-2);
      box-shadow: 0 18px 34px rgba(0,0,0,0.35);
    }
    .stat-num {
      font-size: 34px;
      font-weight: 900;
      background: linear-gradient(135deg, #fff, var(--primary-2));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .stat-label { color: var(--muted); font-size: 13.5px; font-weight: 600; margin-top: 4px; }

    /* Category Grid (12 categories!) */
    .cat-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }
    .cat-card {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 22px;
      padding: 20px;
      backdrop-filter: blur(12px);
      transition: transform 0.28s cubic-bezier(.22,1,.36,1), border-color 0.28s ease, box-shadow 0.28s ease;
      cursor: default;
    }
    .cat-card:hover {
      transform: translateY(-8px) scale(1.02);
      border-color: var(--cat-color, var(--primary-2));
      box-shadow: 0 20px 36px rgba(0,0,0,0.38);
    }
    .cat-emoji-box {
      width: 52px;
      height: 52px;
      border-radius: 16px;
      display: grid;
      place-items: center;
      font-size: 26px;
      margin-bottom: 14px;
      transition: transform 0.3s ease;
    }
    .cat-card:hover .cat-emoji-box { transform: rotate(-8deg) scale(1.12); }
    .cat-card h3 { font-size: 16.5px; font-weight: 800; margin-bottom: 4px; }
    .cat-card p { font-size: 13px; color: var(--muted); }

    /* Feature Bento Grid */
    .bento {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }
    .feat-card {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 24px;
      padding: 26px;
      position: relative;
      overflow: hidden;
      transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
    }
    .feat-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at top right, var(--glow), transparent 62%);
      opacity: 0;
      transition: opacity 0.35s ease;
    }
    .feat-card:hover {
      transform: translateY(-7px);
      border-color: var(--primary-2);
      box-shadow: 0 22px 40px rgba(0,0,0,0.4);
    }
    .feat-card:hover::before { opacity: 1; }
    .feat-icon {
      width: 48px;
      height: 48px;
      border-radius: 15px;
      background: linear-gradient(135deg, var(--primary), var(--primary-2));
      display: grid;
      place-items: center;
      font-size: 22px;
      margin-bottom: 16px;
      box-shadow: 0 10px 22px var(--glow);
    }
    .feat-card h3 { font-size: 18px; font-weight: 800; margin-bottom: 8px; position: relative; }
    .feat-card p { font-size: 14px; color: var(--muted); position: relative; }

    /* Steps Timeline */
    .steps {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;
    }
    .step-card {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 22px;
      padding: 24px;
      transition: transform 0.3s ease, border-color 0.3s ease;
    }
    .step-card:hover { transform: translateY(-6px); border-color: var(--primary-2); }
    .step-num {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary), var(--primary-2));
      display: grid;
      place-items: center;
      font-weight: 900;
      font-size: 16px;
      margin-bottom: 14px;
    }
    .step-card h3 { font-size: 16px; font-weight: 800; margin-bottom: 6px; }
    .step-card p { font-size: 13.5px; color: var(--muted); }

    /* FAQ */
    .faq-list { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
    .faq-item {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 18px;
      overflow: hidden;
      transition: border-color 0.25s ease;
    }
    .faq-item:hover { border-color: var(--primary-2); }
    .faq-q {
      width: 100%;
      padding: 18px 22px;
      background: none;
      border: none;
      color: var(--text);
      font-size: 15.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      text-align: left;
    }
    .faq-a {
      max-height: 0;
      overflow: hidden;
      padding: 0 22px;
      color: var(--muted);
      font-size: 14px;
      transition: max-height 0.32s ease, padding 0.32s ease;
    }
    .faq-item.open .faq-a { max-height: 180px; padding: 0 22px 18px; }
    .faq-item.open .faq-plus { transform: rotate(45deg); }
    .faq-plus { font-size: 20px; color: var(--primary-2); transition: transform 0.25s ease; }

    /* Final CTA */
    .cta-box {
      border-radius: 32px;
      padding: 60px 32px;
      text-align: center;
      background: linear-gradient(135deg, var(--primary-dark), var(--primary), var(--primary-2));
      box-shadow: 0 28px 60px var(--glow);
      position: relative;
      overflow: hidden;
    }
    .cta-box h2 { font-size: clamp(28px, 4vw, 44px); font-weight: 900; margin-bottom: 12px; }
    .cta-box p { font-size: 16.5px; opacity: 0.92; max-width: 540px; margin: 0 auto 28px; }
    .btn-white {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 15px 30px;
      border-radius: 16px;
      background: #fff;
      color: #064E4A;
      font-weight: 900;
      font-size: 15.5px;
      text-decoration: none;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
      box-shadow: 0 12px 26px rgba(0,0,0,0.22);
    }
    .btn-white:hover { transform: translateY(-4px) scale(1.04); }

    /* Footer */
    footer {
      border-top: 1px solid var(--card-border);
      padding: 36px 24px;
      margin-top: 40px;
    }
    .footer-inner {
      max-width: 1180px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 13.5px;
      color: var(--muted);
    }
    .footer-links { display: flex; gap: 20px; flex-wrap: wrap; }
    .footer-links a { color: var(--muted); text-decoration: none; transition: color 0.2s ease; }
    .footer-links a:hover { color: #fff; }

    /* Scroll Reveal Animations */
    .reveal {
      opacity: 0;
      transform: translateY(26px);
      transition: opacity 0.65s ease, transform 0.65s cubic-bezier(.22,1,.36,1);
    }
    .reveal.visible { opacity: 1; transform: translateY(0); }

    /* Responsive */
    @media (max-width: 960px) {
      .hero { grid-template-columns: 1fr; text-align: center; padding-top: 48px; }
      .hero p { margin-left: auto; margin-right: auto; }
      .btn-group { justify-content: center; }
      .cat-grid { grid-template-columns: repeat(2, 1fr); }
      .bento, .steps, .stats-strip { grid-template-columns: repeat(2, 1fr); }
      .fc-1, .fc-2 { display: none; }
      .nav-links a:not(.nav-cta) { display: none; }
    }
    @media (max-width: 520px) {
      .cat-grid, .bento, .steps, .stats-strip { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="bg-mesh">
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
    <div class="orb orb-3"></div>
  </div>

  <header>
    <nav class="nav">
      <a class="brand" href="/">
        <span class="brand-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2l8 3.5v6c0 5.5-3.4 9.5-8 11-4.6-1.5-8-5.5-8-11v-6L12 2z"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
        </span>
        ${app}
      </a>
      <div class="nav-links">
        <a href="#categories">Categories</a>
        <a href="#features">Features</a>
        <a href="#how">How It Works</a>
        <a href="/privacy">Privacy</a>
        <a href="#install" class="nav-cta">Get App</a>
      </div>
    </nav>
  </header>

  <main class="container">
    <!-- Hero -->
    <section class="hero">
      <div>
        <div class="badge"><span class="pulse-dot"></span> Smart Expiry &amp; Renewal Tracker · Android</div>
        <h1>Never Miss an <span class="gradient-text">Expiry Date</span> Ever Again.</h1>
        <p>From milk, medicine &amp; skincare to passports, insurance, EB bills, subscriptions &amp; vehicle papers — ${app} tracks every deadline and alerts you right on time.</p>

        <div class="btn-group">
          <a href="#install" class="btn-primary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 20.5v-17c0-.83.67-1.5 1.5-1.5.31 0 .61.1.86.28l14.08 8.5c.69.42.69 1.42 0 1.84L5.36 21.12c-.25.18-.55.28-.86.28-.83 0-1.5-.67-1.5-1.5z"/></svg>
            Install ${app}
          </a>
          <a href="#how" class="btn-ghost">See How It Works &rarr;</a>
        </div>

        <div class="theme-bar" aria-label="Preview app themes">
          <span>Try Theme:</span>
          <button class="swatch active" style="background:linear-gradient(135deg,#0D9488,#10B981)" data-p="#0D9488" data-p2="#10B981" data-pd="#064E4A" title="Teal"></button>
          <button class="swatch" style="background:linear-gradient(135deg,#C026D3,#EC4899)" data-p="#C026D3" data-p2="#EC4899" data-pd="#581C87" title="Magenta"></button>
          <button class="swatch" style="background:linear-gradient(135deg,#2563EB,#06B6D4)" data-p="#2563EB" data-p2="#06B6D4" data-pd="#1E3A8A" title="Ocean"></button>
          <button class="swatch" style="background:linear-gradient(135deg,#EA580C,#F43F5E)" data-p="#EA580C" data-p2="#F43F5E" data-pd="#7C2D12" title="Sunset"></button>
          <button class="swatch" style="background:linear-gradient(135deg,#7C3AED,#A855F7)" data-p="#7C3AED" data-p2="#A855F7" data-pd="#3B0764" title="Violet"></button>
        </div>
      </div>

      <div class="phone-stage">
        <div class="float-chip fc-1">🔔 <span>30 · 7 · 1 day smart alerts</span></div>
        <div class="float-chip fc-2">🎨 <span>12+ Custom Color Themes</span></div>
        <div class="phone">
          <div class="notch"></div>
          <div class="screen">
            <div class="screen-hero">
              <div class="screen-hero-top">
                <div>
                  <small style="opacity:.78;font-size:10px;font-weight:800;letter-spacing:1px">GOOD EVENING</small>
                  <div style="font-size:17px;font-weight:900">Your Tracker</div>
                </div>
                <div class="ring-mini">90%</div>
              </div>
            </div>
            <div class="screen-stats">
              <div class="s-card"><b style="color:#059669">4</b><small>Safe</small></div>
              <div class="s-card"><b style="color:#D97706">1</b><small>Soon</small></div>
              <div class="s-card"><b style="color:#DC2626">0</b><small>Expired</small></div>
            </div>
            <div class="screen-list">
              <div class="m-item danger">
                <div class="m-dot">🥛</div>
                <div class="m-info"><b>Milk Packet</b><small>Food · Expires soon</small></div>
                <span class="m-pill warn">3d left</span>
              </div>
              <div class="m-item">
                <div class="m-dot">🧴</div>
                <div class="m-info"><b>Sunscreen SPF 50</b><small>Skincare · 6 mo left</small></div>
                <span class="m-pill">Safe</span>
              </div>
              <div class="m-item">
                <div class="m-dot">📺</div>
                <div class="m-info"><b>Netflix Plan</b><small>Subscription · Monthly</small></div>
                <span class="m-pill">30d</span>
              </div>
              <div class="m-item">
                <div class="m-dot">🛡️</div>
                <div class="m-info"><b>Bike Insurance</b><small>Insurance · Yearly</small></div>
                <span class="m-pill">Safe</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Strip -->
    <div class="stats-strip reveal">
      <div class="stat-box"><div class="stat-num">12</div><div class="stat-label">Expiry Categories</div></div>
      <div class="stat-box"><div class="stat-num">14+</div><div class="stat-label">One-Tap Quick Templates</div></div>
      <div class="stat-box"><div class="stat-num">100%</div><div class="stat-label">Private Local Reminders</div></div>
      <div class="stat-box"><div class="stat-num">0</div><div class="stat-label">Ads or Data Selling</div></div>
    </div>

    <!-- Categories -->
    <section id="categories">
      <div class="sec-head reveal">
        <div class="sec-kicker">Track Everything That Expires</div>
        <h2>12 Smart Categories Built for Real Life</h2>
        <p>Every item you buy, renew, or subscribe to — neatly organized with vibrant custom icons and smart reminder presets.</p>
      </div>
      <div class="cat-grid">
        <div class="cat-card reveal" style="--cat-color:#EA580C"><div class="cat-emoji-box" style="background:rgba(234,88,12,.18)">🥛</div><h3>Food &amp; Groceries</h3><p>Milk, bread, eggs, spices, sauces, snacks</p></div>
        <div class="cat-card reveal" style="--cat-color:#E11D48"><div class="cat-emoji-box" style="background:rgba(225,29,72,.18)">💊</div><h3>Medicine</h3><p>Tablets, syrup, eye drops, first-aid kits</p></div>
        <div class="cat-card reveal" style="--cat-color:#EC4899"><div class="cat-emoji-box" style="background:rgba(236,72,153,.18)">🧴</div><h3>Skincare &amp; Beauty</h3><p>Sunscreen, serum, lipstick, face wash</p></div>
        <div class="cat-card reveal" style="--cat-color:#2563EB"><div class="cat-emoji-box" style="background:rgba(37,99,235,.18)">🛂</div><h3>Documents</h3><p>Passport, license, visa, ID renewals</p></div>
        <div class="cat-card reveal" style="--cat-color:#0D9488"><div class="cat-emoji-box" style="background:rgba(13,148,136,.18)">🛡️</div><h3>Insurance</h3><p>Bike, car, health &amp; family policies</p></div>
        <div class="cat-card reveal" style="--cat-color:#7C3AED"><div class="cat-emoji-box" style="background:rgba(124,58,237,.18)">📺</div><h3>Subscriptions</h3><p>Netflix, recharge, Spotify, apps, cloud</p></div>
        <div class="cat-card reveal" style="--cat-color:#F59E0B"><div class="cat-emoji-box" style="background:rgba(245,158,11,.18)">💡</div><h3>Bills &amp; Utilities</h3><p>EB electricity, Wi-Fi, gas, house rent</p></div>
        <div class="cat-card reveal" style="--cat-color:#D97706"><div class="cat-emoji-box" style="background:rgba(217,119,6,.18)">🏅</div><h3>Warranties</h3><p>Phone, laptop, AC, fridge &amp; TV bills</p></div>
        <div class="cat-card reveal" style="--cat-color:#0284C7"><div class="cat-emoji-box" style="background:rgba(2,132,199,.18)">🚗</div><h3>Vehicle</h3><p>RC book, PUC certificate, service due</p></div>
        <div class="cat-card reveal" style="--cat-color:#16A34A"><div class="cat-emoji-box" style="background:rgba(22,163,74,.18)">💪</div><h3>Fitness &amp; Health</h3><p>Protein powder, gym pass, supplements</p></div>
        <div class="cat-card reveal" style="--cat-color:#4F46E5"><div class="cat-emoji-box" style="background:rgba(79,70,229,.18)">📚</div><h3>Education</h3><p>Exam fees, library books, course access</p></div>
        <div class="cat-card reveal" style="--cat-color:#64748B"><div class="cat-emoji-box" style="background:rgba(100,116,139,.22)">🎁</div><h3>Other</h3><p>Gift cards, coupons, domains, tickets</p></div>
      </div>
    </section>

    <!-- Features -->
    <section id="features">
      <div class="sec-head reveal">
        <div class="sec-kicker">Packed With Thoughtful Power</div>
        <h2>Designed to Feel Effortless Every Day</h2>
        <p>No spreadsheets, no clutter — just smart visuals, smooth animations, and timely reminders.</p>
      </div>
      <div class="bento">
        <div class="feat-card reveal"><div class="feat-icon">🎯</div><h3>Expiry Health Ring</h3><p>See your safety score at a glance with color-coded Green (Safe), Orange (Soon), and Red (Expired) counts.</p></div>
        <div class="feat-card reveal"><div class="feat-icon">📅</div><h3>Scrollable 7-Day Strip</h3><p>Browse this week, next week, and beyond with dots showing every day something expires.</p></div>
        <div class="feat-card reveal"><div class="feat-icon">🔔</div><h3>Offline Local Reminders</h3><p>Custom alerts 30, 7, 1 day before and on the expiry day — scheduled privately on your phone.</p></div>
        <div class="feat-card reveal"><div class="feat-icon">🔄</div><h3>One-Tap "Renewed"</h3><p>Monthly and yearly renewals jump forward automatically and log a clean vertical Renewal Timeline.</p></div>
        <div class="feat-card reveal"><div class="feat-icon">💰</div><h3>Renewal Spend Tracker</h3><p>Know your estimated monthly and yearly recurring bill spend before surprises hit your wallet.</p></div>
        <div class="feat-card reveal"><div class="feat-icon">🎨</div><h3>Unlimited Custom Themes</h3><p>Pick from 12 curated palettes, Dark/Light mode, or enter any hex color to make ${app} truly yours.</p></div>
      </div>
    </section>

    <!-- How it works -->
    <section id="how">
      <div class="sec-head reveal">
        <div class="sec-kicker">Simple 4-Step Flow</div>
        <h2>Start Organizing in Under 30 Seconds</h2>
      </div>
      <div class="steps">
        <div class="step-card reveal"><div class="step-num">1</div><h3>Tap + or Template</h3><p>Choose a one-tap template like Milk, Medicine, Recharge, or Passport.</p></div>
        <div class="step-card reveal"><div class="step-num">2</div><h3>Pick Expiry Date</h3><p>Use quick pills (+7d, +1mo, +1yr) or the calendar, plus optional photo &amp; price.</p></div>
        <div class="step-card reveal"><div class="step-num">3</div><h3>Get Smart Alerts</h3><p>Your phone notifies you 30, 7, 1 day before and on the exact day.</p></div>
        <div class="step-card reveal"><div class="step-num">4</div><h3>Tap Renewed</h3><p>Keep full renewal history and never waste money on expired items again.</p></div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq">
      <div class="sec-head reveal">
        <div class="sec-kicker">Got Questions?</div>
        <h2>Frequently Asked Questions</h2>
      </div>
      <div class="faq-list">
        <div class="faq-item reveal">
          <button class="faq-q">Is ${app} free and private? <span class="faq-plus">+</span></button>
          <div class="faq-a">Yes! ${app} has no ads, no third-party tracking, and never sells your data. Your passwords are encrypted with bcrypt and tokens stay inside Android SecureStore.</div>
        </div>
        <div class="faq-item reveal">
          <button class="faq-q">Do reminders work without internet? <span class="faq-plus">+</span></button>
          <div class="faq-a">Yes! All expiry reminders are scheduled locally on your Android device, so they arrive on time even when you are offline.</div>
        </div>
        <div class="faq-item reveal">
          <button class="faq-q">Can I delete my account and all data? <span class="faq-plus">+</span></button>
          <div class="faq-a">Anytime! Delete instantly inside the app (Settings &rarr; Delete Account) or use our web <a href="/delete-account" style="color:var(--primary-2)">Account Deletion page</a>.</div>
        </div>
      </div>
    </section>

    <!-- Final CTA -->
    <section id="install">
      <div class="cta-box reveal">
        <h2>Ready to Stop Forgetting Expiry Dates?</h2>
        <p>Join ${app} and keep your food, medicine, skincare, bills, documents, and renewals organized in one gorgeous private app.</p>
        <a href="/privacy" class="btn-white">Coming Soon on Google Play &rarr;</a>
      </div>
    </section>
  </main>

  <footer>
    <div class="footer-inner">
      <div>&copy; ${year} <strong>${app}</strong> · Smart Expiry &amp; Renewal Tracker</div>
      <div class="footer-links">
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/delete-account">Delete Account</a>
        <a href="mailto:${support}">${support}</a>
      </div>
    </div>
  </footer>

  <script>
    // Live Interactive Theme Switcher
    const root = document.documentElement;
    document.querySelectorAll('.swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        btn.classList.add('active');
        root.style.setProperty('--primary', btn.dataset.p);
        root.style.setProperty('--primary-2', btn.dataset.p2);
        root.style.setProperty('--primary-dark', btn.dataset.pd);
        root.style.setProperty('--glow', btn.dataset.p + '58');
      });
    });

    // Scroll Reveal Animations
    const observer = new IntersectionObserver(entries => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add('visible'), Math.min(i * 45, 220));
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // FAQ Accordion
    document.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      });
    });
  </script>
</body>
</html>`;
}
