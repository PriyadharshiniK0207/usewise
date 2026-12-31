import React from 'react';
import { StyleSheet, View } from 'react-native';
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
import { ItemCategory } from '../types/api';

/**
 * Hand-crafted multi-layered colorful SVG illustrations for every UseWise category.
 * Vector-sharp at every Android screen density with zero bloat!
 */
export function CategoryArt({
  category,
  size = 44,
  rounded = 14
}: {
  category: ItemCategory;
  size?: number;
  rounded?: number;
}) {
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: rounded }]}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id="foodBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFF1E6" />
            <Stop offset="1" stopColor="#FFD8B8" />
          </LinearGradient>
          <LinearGradient id="medBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFE8EC" />
            <Stop offset="1" stopColor="#FFC8D3" />
          </LinearGradient>
          <LinearGradient id="docBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#E6F2FF" />
            <Stop offset="1" stopColor="#C1DDFF" />
          </LinearGradient>
          <LinearGradient id="insBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#E0FBF3" />
            <Stop offset="1" stopColor="#B2F1E0" />
          </LinearGradient>
          <LinearGradient id="subBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F0E9FF" />
            <Stop offset="1" stopColor="#D7C4FF" />
          </LinearGradient>
          <LinearGradient id="warBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFF6DB" />
            <Stop offset="1" stopColor="#FFE199" />
          </LinearGradient>
          <LinearGradient id="vehBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#E2F4FF" />
            <Stop offset="1" stopColor="#B9E3FF" />
          </LinearGradient>
          <LinearGradient id="othBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#EEF2F6" />
            <Stop offset="1" stopColor="#D5DEE8" />
          </LinearGradient>
          <LinearGradient id="skinBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFF0F6" />
            <Stop offset="1" stopColor="#FFCEE3" />
          </LinearGradient>
          <LinearGradient id="billBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFF9DB" />
            <Stop offset="1" stopColor="#FFE58F" />
          </LinearGradient>
          <LinearGradient id="fitBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#E6FBF0" />
            <Stop offset="1" stopColor="#BBF2D2" />
          </LinearGradient>
          <LinearGradient id="eduBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#ECEEFF" />
            <Stop offset="1" stopColor="#CBD2FF" />
          </LinearGradient>
        </Defs>

        {category === 'Food' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#foodBg)" />
            {/* Milk carton */}
            <Polygon points="16,24 27,16 38,24" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.5" />
            <Rect x="16" y="24" width="22" height="27" rx="3" fill="#FFFFFF" />
            <Rect x="16" y="34" width="22" height="9" fill="#3B82F6" opacity="0.85" />
            <Path d="M21 20 L33 20" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
            {/* Glossy red apple */}
            <Circle cx="44" cy="40" r="10.5" fill="#EA580C" />
            <Ellipse cx="40.5" cy="36.5" rx="3" ry="4.5" fill="#FDBA74" opacity="0.55" />
            <Path d="M44 30 C44 25, 48 24, 51 25" stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <Circle cx="49" cy="27" r="3" fill="#22C55E" />
            <Ellipse cx="32" cy="54" rx="19" ry="2.6" fill="#C2410C" opacity="0.14" />
          </>
        )}

        {category === 'Medicine' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#medBg)" />
            {/* Pill bottle */}
            <Rect x="17" y="13" width="20" height="7" rx="2.5" fill="#BE123C" />
            <Rect x="15" y="20" width="24" height="30" rx="5" fill="#FFFFFF" />
            <Rect x="15" y="29" width="24" height="12" fill="#FB7185" opacity="0.28" />
            <Rect x="25" y="31" width="4" height="8" rx="1" fill="#E11D48" />
            <Rect x="23" y="33" width="8" height="4" rx="1" fill="#E11D48" />
            {/* Floating tilted capsule */}
            <Rect
              x="36"
              y="29"
              width="19"
              height="10"
              rx="5"
              fill="#E11D48"
              transform="rotate(-35 45 34)"
            />
            <Rect
              x="44"
              y="29"
              width="11"
              height="10"
              rx="5"
              fill="#FFFFFF"
              transform="rotate(-35 45 34)"
            />
            <Ellipse cx="32" cy="54" rx="18" ry="2.5" fill="#9F1239" opacity="0.15" />
          </>
        )}

        {category === 'Documents' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#docBg)" />
            {/* Back official sheet */}
            <Rect x="25" y="12" width="24" height="32" rx="4" fill="#FFFFFF" transform="rotate(8 37 28)" />
            <Rect x="29" y="20" width="14" height="2.6" rx="1.3" fill="#93C5FD" transform="rotate(8 36 21)" />
            <Rect x="29" y="26" width="11" height="2.6" rx="1.3" fill="#BFDBFE" transform="rotate(8 34 27)" />
            {/* Passport booklet */}
            <Rect x="14" y="16" width="26" height="35" rx="4.5" fill="#1D4ED8" />
            <Circle cx="27" cy="30" r="7" stroke="#FCD34D" strokeWidth="1.8" fill="none" />
            <Path d="M20 30 L34 30 M27 23 C23.5 26, 23.5 34, 27 37 M27 23 C30.5 26, 30.5 34, 27 37" stroke="#FCD34D" strokeWidth="1.3" fill="none" />
            <Rect x="21" y="42" width="12" height="2.5" rx="1.2" fill="#FCD34D" />
            <Ellipse cx="32" cy="55" rx="19" ry="2.4" fill="#1E3A8A" opacity="0.16" />
          </>
        )}

        {category === 'Insurance' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#insBg)" />
            {/* Protection Shield */}
            <Path
              d="M32 10 L50 17 V31 C50 42 42.5 50 32 54 C21.5 50 14 42 14 31 V17 Z"
              fill="#0D9488"
            />
            <Path
              d="M32 13.5 L46.5 19.2 V30.5 C46.5 39.5 40.3 46.2 32 49.8 Z"
              fill="#14B8A6"
              opacity="0.7"
            />
            <Path
              d="M24 32 L29.5 37.5 L41 25"
              stroke="#FFFFFF"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <Circle cx="49" cy="14" r="3" fill="#FCD34D" />
            <Ellipse cx="32" cy="57" rx="15" ry="2.2" fill="#0F766E" opacity="0.16" />
          </>
        )}

        {category === 'Subscription' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#subBg)" />
            {/* Subscription Card */}
            <Rect x="10" y="18" width="40" height="27" rx="6" fill="#7C3AED" />
            <Rect x="10" y="25" width="40" height="5.5" fill="#4C1D95" opacity="0.55" />
            <Rect x="15" y="35" width="12" height="4" rx="2" fill="#DDD6FE" />
            {/* Play badge */}
            <Circle cx="46" cy="41" r="10.5" fill="#A855F7" stroke="#FFFFFF" strokeWidth="2.5" />
            <Polygon points="43.5,36.5 51,41 43.5,45.5" fill="#FFFFFF" />
            <Circle cx="16" cy="12" r="2.6" fill="#F472B6" />
            <Ellipse cx="31" cy="55" rx="18" ry="2.4" fill="#5B21B6" opacity="0.16" />
          </>
        )}

        {category === 'Warranty' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#warBg)" />
            {/* Receipt card */}
            <Rect x="16" y="13" width="26" height="34" rx="4" fill="#FFFFFF" />
            <Rect x="21" y="20" width="16" height="2.8" rx="1.4" fill="#FCD34D" />
            <Rect x="21" y="26" width="12" height="2.5" rx="1.2" fill="#FDE68A" />
            <Rect x="21" y="32" width="14" height="2.5" rx="1.2" fill="#FDE68A" />
            {/* Ribbon tails + Gold Seal */}
            <Polygon points="37,40 42,54 45,50 48,54 47,39" fill="#B45309" />
            <Circle cx="43" cy="36" r="11" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
            <Path
              d="M38.5 36 L41.5 39 L47.5 32.5"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </>
        )}

        {category === 'Vehicle' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#vehBg)" />
            {/* Sleek Car */}
            <Path
              d="M17 31 L22 19 C23 17 25 16 28 16 H36 C39 16 41 17 42 19 L47 31 Z"
              fill="#0284C7"
            />
            <Path d="M21 29 L24.5 20.5 H39.5 L43 29 Z" fill="#BAE6FD" />
            <Rect x="11" y="29" width="42" height="14" rx="6" fill="#0369A1" />
            <Circle cx="18" cy="35" r="3" fill="#FDE047" />
            <Circle cx="46" cy="35" r="3" fill="#FDE047" />
            <Circle cx="20" cy="44" r="5.5" fill="#1E293B" />
            <Circle cx="20" cy="44" r="2.2" fill="#94A3B8" />
            <Circle cx="44" cy="44" r="5.5" fill="#1E293B" />
            <Circle cx="44" cy="44" r="2.2" fill="#94A3B8" />
            <Ellipse cx="32" cy="54" rx="22" ry="2.4" fill="#0C4A6E" opacity="0.16" />
          </>
        )}

        {category === 'Skincare' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#skinBg)" />
            {/* Sunscreen / Serum Bottle */}
            <Rect x="22" y="13" width="12" height="7" rx="2.5" fill="#DB2777" />
            <Rect x="16" y="20" width="24" height="30" rx="9" fill="#FFFFFF" />
            <Rect x="16" y="31" width="24" height="10" fill="#F472B6" opacity="0.4" />
            <Circle cx="28" cy="36" r="4" fill="#EC4899" />
            {/* Serum Dropper */}
            <Circle cx="46" cy="24" r="3" fill="#F9A8D4" />
            <Path d="M46 31 C46 31, 40 39, 40 43.5 A6 6 0 0 0 52 43.5 C52 39, 46 31, 46 31 Z" fill="#EC4899" />
            <Circle cx="44" cy="43" r="1.8" fill="#FCE7F3" />
            <Ellipse cx="32" cy="54" rx="18" ry="2.4" fill="#9D174D" opacity="0.14" />
          </>
        )}

        {category === 'Bills' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#billBg)" />
            {/* Paper bill */}
            <Rect x="14" y="12" width="29" height="38" rx="4" fill="#FFFFFF" />
            <Rect x="19" y="19" width="18" height="3" rx="1.5" fill="#FCD34D" />
            <Rect x="19" y="26" width="13" height="2.6" rx="1.3" fill="#E2E8F0" />
            <Rect x="19" y="32" width="16" height="2.6" rx="1.3" fill="#E2E8F0" />
            <Rect x="19" y="39" width="10" height="3.2" rx="1.6" fill="#F59E0B" />
            {/* Lightning bolt badge */}
            <Circle cx="44" cy="38" r="11" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2.5" />
            <Polygon points="45,30 39,39 44,39 42.5,46 49.5,36.5 44.5,36.5" fill="#FFFFFF" />
            <Ellipse cx="32" cy="55" rx="19" ry="2.4" fill="#B45309" opacity="0.16" />
          </>
        )}

        {category === 'Fitness' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#fitBg)" />
            {/* Dumbbell */}
            <Rect x="13" y="26" width="7" height="16" rx="3" fill="#15803D" />
            <Rect x="9" y="29" width="5" height="10" rx="2.5" fill="#22C55E" />
            <Rect x="20" y="31.5" width="24" height="5" rx="2.5" fill="#334155" />
            <Rect x="44" y="26" width="7" height="16" rx="3" fill="#15803D" />
            <Rect x="50" y="29" width="5" height="10" rx="2.5" fill="#22C55E" />
            {/* Heart pulse badge */}
            <Circle cx="32" cy="18" r="8" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
            <Path d="M28 18 H30 L31.2 15 L33 21 L34.2 18 H36" stroke="#FFFFFF" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Ellipse cx="32" cy="52" rx="20" ry="2.5" fill="#166534" opacity="0.15" />
          </>
        )}

        {category === 'Education' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#eduBg)" />
            {/* Graduation book */}
            <Rect x="14" y="32" width="36" height="16" rx="4" fill="#4338CA" />
            <Rect x="17" y="35" width="30" height="10" rx="2" fill="#FFFFFF" />
            <Rect x="14" y="32" width="7" height="16" rx="2" fill="#312E81" />
            {/* Graduation cap */}
            <Polygon points="32,12 52,21 32,30 12,21" fill="#4F46E5" />
            <Polygon points="32,14 48,21 32,28 16,21" fill="#6366F1" />
            <Path d="M50 22 V33" stroke="#FCD34D" strokeWidth="2.5" strokeLinecap="round" />
            <Circle cx="50" cy="34.5" r="2.8" fill="#F59E0B" />
            <Ellipse cx="32" cy="54" rx="19" ry="2.3" fill="#312E81" opacity="0.15" />
          </>
        )}

        {category === 'Other' && (
          <>
            <Rect x="0" y="0" width="64" height="64" rx="16" fill="url(#othBg)" />
            {/* Isometric 3D Box */}
            <Polygon points="32,12 50,21 32,30 14,21" fill="#64748B" />
            <Polygon points="14,21 32,30 32,50 14,41" fill="#475569" />
            <Polygon points="50,21 32,30 32,50 50,41" fill="#334155" />
            <Polygon points="23,16.5 41,25.5 38,27 20,18" fill="#14B8A6" />
            <Circle cx="51" cy="14" r="2.6" fill="#0D9488" />
            <Circle cx="13" cy="13" r="2" fill="#F59E0B" />
            <Ellipse cx="32" cy="54" rx="18" ry="2.3" fill="#0F172A" opacity="0.14" />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  }
});
