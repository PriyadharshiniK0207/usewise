import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { TrackedItem } from '../types/api';
import { dateToLocalDateString } from '../utils/dates';
import { FadeSlideIn, ScalePressable } from './ui/Motion';

interface WeekStripProps {
  items: TrackedItem[];
}

/**
 * Interactive rolling 7-day calendar strip.
 * Automatically shifts forward every day (Dec 30–Jan 5 -> tomorrow Dec 31–Jan 6 -> Jan 6–12, etc.).
 * Users can also tap < / > to browse upcoming weeks (e.g., Jan 6–12, Jan 13–19) right on Home!
 */
export function WeekStrip({ items }: WeekStripProps) {
  const { colors } = useTheme();
  const [weekOffset, setWeekOffset] = useState(0);

  const today = new Date();
  const todayKey = dateToLocalDateString(today);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + weekOffset * 7 + i
    );
    const key = dateToLocalDateString(d);
    const matching = items.filter((item) => item.expiryDate === key);
    return {
      key,
      isToday: key === todayKey,
      monthLabel: d.toLocaleDateString('en-US', { month: 'short' }),
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3),
      dayNum: d.getDate(),
      matching
    };
  });

  const startLabel = `${days[0].monthLabel} ${days[0].dayNum}`;
  const endLabel = `${days[6].monthLabel} ${days[6].dayNum}`;
  const totalDue = days.reduce((sum, d) => sum + d.matching.length, 0);

  return (
    <FadeSlideIn delay={95} style={{ paddingHorizontal: 16, marginBottom: 18 }}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.shadow }
        ]}
      >
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>
              {weekOffset === 0 ? 'Next 7 Days' : `${startLabel} – ${endLabel}`}
            </Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              {weekOffset === 0 ? `${startLabel} – ${endLabel} · ` : ''}
              {totalDue} due {weekOffset === 0 ? 'this week' : 'in this week'}
            </Text>
          </View>

          <View style={styles.navRow}>
            {weekOffset !== 0 ? (
              <Pressable
                onPress={() => setWeekOffset(0)}
                style={[styles.todayPill, { backgroundColor: colors.primarySoft }]}
              >
                <Text style={[styles.todayText, { color: colors.primary }]}>Today</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => router.push('/calendar')}
                style={[styles.todayPill, { backgroundColor: colors.primarySoft }]}
              >
                <Text style={[styles.todayText, { color: colors.primary }]}>Month</Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => setWeekOffset((w) => Math.max(0, w - 1))}
              disabled={weekOffset === 0}
              style={[
                styles.arrowBtn,
                {
                  backgroundColor: colors.background,
                  opacity: weekOffset === 0 ? 0.35 : 1
                }
              ]}
              hitSlop={6}
            >
              <Ionicons name="chevron-back" size={16} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={() => setWeekOffset((w) => w + 1)}
              style={[styles.arrowBtn, { backgroundColor: colors.background }]}
              hitSlop={6}
            >
              <Ionicons name="chevron-forward" size={16} color={colors.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.row}>
          {days.map((day) => {
            const hasDue = day.matching.length > 0;
            const dotColor = day.isToday
              ? colors.warning
              : hasDue
                ? colors.danger
                : 'transparent';

            return (
              <ScalePressable
                key={day.key}
                scaleTo={0.9}
                containerStyle={{ flex: 1 }}
                onPress={() => {
                  if (day.matching[0]) {
                    router.push(`/item/${day.matching[0].id}`);
                  } else {
                    router.push('/(tabs)/items');
                  }
                }}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: day.isToday
                      ? colors.primary
                      : hasDue
                        ? colors.warningSoft
                        : colors.background,
                    borderColor: day.isToday
                      ? colors.primary
                      : hasDue
                        ? colors.warning + '66'
                        : 'transparent'
                  }
                ]}
              >
                <Text
                  style={[
                    styles.weekday,
                    { color: day.isToday ? 'rgba(255,255,255,0.82)' : colors.textMuted }
                  ]}
                >
                  {day.weekday}
                </Text>
                <Text
                  style={[
                    styles.dayNum,
                    { color: day.isToday ? '#FFFFFF' : hasDue ? colors.warning : colors.text }
                  ]}
                >
                  {day.dayNum}
                </Text>
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: day.isToday && hasDue ? '#FFFFFF' : dotColor }
                  ]}
                />
              </ScalePressable>
            );
          })}
        </View>
      </View>
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8
  },
  title: {
    fontSize: 15,
    fontWeight: '800'
  },
  sub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  todayPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999
  },
  todayText: {
    fontSize: 11,
    fontWeight: '800'
  },
  arrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  row: {
    flexDirection: 'row',
    gap: 6
  },
  dayPill: {
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1
  },
  weekday: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 3
  },
  dayNum: {
    fontSize: 15,
    fontWeight: '800'
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 4
  }
});
