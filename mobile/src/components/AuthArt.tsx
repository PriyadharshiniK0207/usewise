import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop
} from 'react-native-svg';

/**
 * Bespoke full-scene illustration for the Login screen.
 * Designed to sit seamlessly on ANY user-selected theme gradient!
 */
export function LoginHeroArt({ width = 280, height = 165 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 320 185">
      <Defs>
        <LinearGradient id="glassCard" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.96" />
          <Stop offset="1" stopColor="#E2F2F0" stopOpacity="0.88" />
        </LinearGradient>
        <LinearGradient id="goldBell" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FDE68A" />
          <Stop offset="1" stopColor="#F59E0B" />
        </LinearGradient>
        <LinearGradient id="shieldCore" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#34D399" />
          <Stop offset="1" stopColor="#059669" />
        </LinearGradient>
      </Defs>

      {/* Soft translucent aura rings */}
      <Circle cx="160" cy="94" r="78" fill="#FFFFFF" opacity="0.10" />
      <Circle cx="160" cy="94" r="56" fill="#FFFFFF" opacity="0.13" />

      {/* Ground shadow */}
      <Ellipse cx="160" cy="166" rx="108" ry="8" fill="#000000" opacity="0.18" />

      {/* Left floating Milk/Food card */}
      <Rect x="22" y="64" width="66" height="72" rx="16" fill="url(#glassCard)" transform="rotate(-10 55 100)" />
      <Polygon points="44,82 54,75 64,82" fill="#FB923C" transform="rotate(-10 55 100)" />
      <Rect x="44" y="82" width="20" height="26" rx="3" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2" transform="rotate(-10 55 100)" />
      <Rect x="44" y="92" width="20" height="8" fill="#FDBA74" transform="rotate(-10 55 100)" />
      <Rect x="36" y="116" width="36" height="5" rx="2.5" fill="#CBD5E1" transform="rotate(-10 55 100)" />

      {/* Right floating Passport/Document card */}
      <Rect x="232" y="62" width="66" height="74" rx="16" fill="url(#glassCard)" transform="rotate(10 265 99)" />
      <Rect x="249" y="76" width="30" height="36" rx="5" fill="#2563EB" transform="rotate(10 265 99)" />
      <Circle cx="264" cy="91" r="7" stroke="#FCD34D" strokeWidth="1.8" fill="none" transform="rotate(10 265 99)" />
      <Rect x="256" y="103" width="16" height="3" rx="1.5" fill="#FCD34D" transform="rotate(10 265 99)" />
      <Rect x="246" y="118" width="36" height="5" rx="2.5" fill="#CBD5E1" transform="rotate(10 265 99)" />

      {/* Center hero calendar card */}
      <Rect x="104" y="34" width="112" height="122" rx="22" fill="url(#glassCard)" />
      <Rect x="104" y="34" width="112" height="30" rx="18" fill="#0F172A" opacity="0.12" />
      <Rect x="128" y="24" width="11" height="22" rx="5.5" fill="#FFFFFF" />
      <Rect x="181" y="24" width="11" height="22" rx="5.5" fill="#FFFFFF" />
      {/* Calendar grid cells */}
      <Rect x="120" y="78" width="18" height="16" rx="5" fill="#E2E8F0" />
      <Rect x="151" y="78" width="18" height="16" rx="5" fill="#DCFCE7" />
      <Rect x="182" y="78" width="18" height="16" rx="5" fill="#FEF3C7" />
      <Rect x="120" y="104" width="18" height="16" rx="5" fill="#FEE2E2" />
      <Rect x="151" y="104" width="18" height="16" rx="5" fill="#DCFCE7" />
      <Rect x="182" y="104" width="18" height="16" rx="5" fill="#E2E8F0" />
      {/* Tiny status dots */}
      <Circle cx="160" cy="86" r="4" fill="#10B981" />
      <Circle cx="191" cy="86" r="4" fill="#F59E0B" />
      <Circle cx="129" cy="112" r="4" fill="#EF4444" />
      <Circle cx="160" cy="112" r="4" fill="#10B981" />
      {/* Bottom progress bar */}
      <Rect x="120" y="132" width="80" height="8" rx="4" fill="#E2E8F0" />
      <Rect x="120" y="132" width="58" height="8" rx="4" fill="#10B981" />

      {/* Floating Golden Notification Bell */}
      <Circle cx="218" cy="40" r="22" fill="#FFFFFF" opacity="0.22" />
      <Path
        d="M218 22 C210 22 206 28 206 36 L203 44 H233 L230 36 C230 28 226 22 218 22 Z"
        fill="url(#goldBell)"
      />
      <Circle cx="218" cy="47" r="4.2" fill="#D97706" />

      {/* Shield checkmark badge */}
      <Path
        d="M96 112 L116 120 V134 C116 146 107.5 154 96 158 C84.5 154 76 146 76 134 V120 Z"
        fill="url(#shieldCore)"
        stroke="#FFFFFF"
        strokeWidth="3"
      />
      <Path
        d="M88 135 L94 141 L105 129"
        stroke="#FFFFFF"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Sparkles */}
      <Circle cx="94" cy="36" r="4" fill="#FDE68A" />
      <Circle cx="246" cy="40" r="3" fill="#FFFFFF" opacity="0.9" />
      <Circle cx="68" cy="146" r="3.5" fill="#FDE68A" opacity="0.85" />
      <Circle cx="256" cy="150" r="4" fill="#FFFFFF" opacity="0.7" />
    </Svg>
  );
}

/**
 * Bespoke full-scene illustration for the Register screen.
 * Highlights protection, money savings, and organized tracking.
 */
export function RegisterHeroArt({ width = 260, height = 138 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 300 155">
      <Defs>
        <LinearGradient id="regShield" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#6EE7B7" />
          <Stop offset="1" stopColor="#059669" />
        </LinearGradient>
        <LinearGradient id="coinGold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FEF08A" />
          <Stop offset="1" stopColor="#F59E0B" />
        </LinearGradient>
      </Defs>

      <Circle cx="150" cy="80" r="64" fill="#FFFFFF" opacity="0.12" />
      <Ellipse cx="150" cy="142" rx="92" ry="6.5" fill="#000000" opacity="0.16" />

      {/* Left card: Skincare / Medicine */}
      <Rect x="32" y="54" width="60" height="62" rx="16" fill="#FFFFFF" opacity="0.94" transform="rotate(-12 62 85)" />
      <Rect x="50" y="68" width="22" height="28" rx="5" fill="#E11D48" transform="rotate(-12 62 85)" />
      <Rect x="59" y="75" width="4" height="12" rx="1" fill="#FFFFFF" transform="rotate(-12 62 85)" />
      <Rect x="55" y="79" width="12" height="4" rx="1" fill="#FFFFFF" transform="rotate(-12 62 85)" />

      {/* Right card: Bills / Subscriptions */}
      <Rect x="208" y="54" width="60" height="62" rx="16" fill="#FFFFFF" opacity="0.94" transform="rotate(12 238 85)" />
      <Rect x="220" y="72" width="36" height="24" rx="6" fill="#7C3AED" transform="rotate(12 238 85)" />
      <Polygon points="235,79 245,84 235,89" fill="#FFFFFF" transform="rotate(12 238 85)" />

      {/* Center shield */}
      <Path
        d="M150 18 L194 34 V68 C194 98 175 118 150 128 C125 118 106 98 106 68 V34 Z"
        fill="url(#regShield)"
        stroke="#FFFFFF"
        strokeWidth="4.5"
      />
      <Path
        d="M132 72 L145 85 L170 56"
        stroke="#FFFFFF"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Golden coin badge */}
      <Circle cx="196" cy="36" r="17" fill="url(#coinGold)" stroke="#FFFFFF" strokeWidth="3" />
      <Path d="M196 27 V45 M191 31 H200 M191 36 H200 M191 36 L199 45" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Sparkles */}
      <Circle cx="102" cy="32" r="4.5" fill="#FDE68A" />
      <Circle cx="222" cy="28" r="3" fill="#FFFFFF" />
      <Circle cx="84" cy="126" r="3.5" fill="#FFFFFF" opacity="0.85" />
      <Circle cx="216" cy="128" r="4" fill="#FDE68A" />
    </Svg>
  );
}
