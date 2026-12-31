import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ItemCard } from '../components/ItemCard';
import { FadeSlideIn, ScalePressable } from '../components/ui/Motion';
import { LoadingView } from '../components/ui/States';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { fetchItems } from '../services/item.service';
import { TrackedItem } from '../types/api';
import { dateToLocalDateString, formatDisplayDate } from '../utils/dates';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const now = new Date();
  const todayKey = dateToLocalDateString(now);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-indexed
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [items, setItems] = useState<TrackedItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetchItems({ limit: 100 });
      setItems(res.items.filter((i) => !i.isUsed));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const changeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const cells: Array<{ key: string; day: number | null }> = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    cells.push({ key: `blank-${i}`, day: null });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(viewYear, viewMonth, day);
    cells.push({ key: dateToLocalDateString(d), day });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ key: `tail-${cells.length}`, day: null });
  }

  const itemsByDate = items.reduce<Record<string, TrackedItem[]>>((acc, item) => {
    acc[item.expiryDate] = [...(acc[item.expiryDate] ?? []), item];
    return acc;
  }, {});

  const selectedItems = itemsByDate[selectedKey] ?? [];
  const monthCount = Object.entries(itemsByDate).reduce((sum, [date, list]) => {
    const [y, m] = date.split('-').map(Number);
    return y === viewYear && m === viewMonth + 1 ? sum + list.length : sum;
  }, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={colors.heroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <SafeAreaView edges={['top']}>
          <View style={styles.topRow}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{t('fullCalendar')}</Text>
              <Text style={styles.sub}>
                {monthCount} expiry date{monthCount === 1 ? '' : 's'} in {monthTitle.split(' ')[0]}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
                setSelectedKey(todayKey);
              }}
              style={styles.todayChip}
            >
              <Text style={styles.todayChipText}>Today</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {loading ? (
        <LoadingView message="Loading calendar..." />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <FadeSlideIn>
            <View
              style={[
                styles.calCard,
                { backgroundColor: colors.surface, borderColor: colors.border }
              ]}
            >
              <View style={styles.monthNav}>
                <ScalePressable
                  onPress={() => changeMonth(-1)}
                  style={[styles.navBtn, { backgroundColor: colors.background }]}
                >
                  <Ionicons name="chevron-back" size={18} color={colors.text} />
                </ScalePressable>
                <Text style={[styles.monthTitle, { color: colors.text }]}>{monthTitle}</Text>
                <ScalePressable
                  onPress={() => changeMonth(1)}
                  style={[styles.navBtn, { backgroundColor: colors.background }]}
                >
                  <Ionicons name="chevron-forward" size={18} color={colors.text} />
                </ScalePressable>
              </View>

              <View style={styles.weekRow}>
                {WEEKDAYS.map((w) => (
                  <Text key={w} style={[styles.weekLabel, { color: colors.textMuted }]}>
                    {w}
                  </Text>
                ))}
              </View>

              <View style={styles.grid}>
                {cells.map((cell) => {
                  if (cell.day === null) {
                    return <View key={cell.key} style={styles.cell} />;
                  }
                  const dueList = itemsByDate[cell.key] ?? [];
                  const isSelected = cell.key === selectedKey;
                  const isToday = cell.key === todayKey;
                  const dotColor = dueList.some((i) => i.status === 'expired')
                    ? colors.danger
                    : dueList.some((i) => i.status === 'expiring_soon')
                      ? colors.warning
                      : colors.safe;

                  return (
                    <Pressable
                      key={cell.key}
                      onPress={() => setSelectedKey(cell.key)}
                      style={[
                        styles.cell,
                        isSelected
                          ? { backgroundColor: colors.primary, borderRadius: 12 }
                          : isToday
                            ? {
                                backgroundColor: colors.primarySoft,
                                borderRadius: 12,
                                borderWidth: 1,
                                borderColor: colors.primary
                              }
                            : null
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          {
                            color: isSelected
                              ? colors.primaryText
                              : isToday
                                ? colors.primary
                                : colors.text
                          }
                        ]}
                      >
                        {cell.day}
                      </Text>
                      {dueList.length > 0 ? (
                        <View
                          style={[
                            styles.dot,
                            { backgroundColor: isSelected ? '#FFFFFF' : dotColor }
                          ]}
                        />
                      ) : (
                        <View style={{ height: 5 }} />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </FadeSlideIn>

          <View style={styles.selectedHeader}>
            <Text style={[styles.selectedTitle, { color: colors.text }]}>
              {formatDisplayDate(selectedKey)}
            </Text>
            <Text style={[styles.selectedCount, { color: colors.textMuted }]}>
              {selectedItems.length} item{selectedItems.length === 1 ? '' : 's'}
            </Text>
          </View>

          {selectedItems.length === 0 ? (
            <View
              style={[
                styles.emptyDay,
                { backgroundColor: colors.surface, borderColor: colors.border }
              ]}
            >
              <Ionicons name="checkmark-circle-outline" size={22} color={colors.safe} />
              <Text style={{ color: colors.textMuted, fontSize: 13.5, flex: 1 }}>
                No expiries or renewals scheduled on this day!
              </Text>
            </View>
          ) : (
            selectedItems.map((item, idx) => (
              <ItemCard
                key={item.id}
                item={item}
                index={idx}
                onPress={() => router.push(`/item/${item.id}`)}
              />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: { color: '#FFFFFF', fontSize: 21, fontWeight: '800' },
  sub: { color: 'rgba(255,255,255,0.82)', fontSize: 12.5, marginTop: 1 },
  todayChip: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999
  },
  todayChipText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 40 },
  calCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    marginBottom: 18
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center'
  },
  monthTitle: { fontSize: 17, fontWeight: '800' },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2
  },
  dayText: { fontSize: 14, fontWeight: '700' },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
  selectedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  selectedTitle: { fontSize: 17, fontWeight: '800' },
  selectedCount: { fontSize: 12.5, fontWeight: '700' },
  emptyDay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16
  }
});
