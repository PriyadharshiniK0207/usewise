import React, { useCallback, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryArt } from '../../components/CategoryArt';
import { HowItWorksModal } from '../../components/HowItWorksModal';
import { ItemCard } from '../../components/ItemCard';
import { WeekStrip } from '../../components/WeekStrip';
import { HealthRing } from '../../components/ui/HealthRing';
import {
  AnimatedCounter,
  FadeSlideIn,
  FloatingView,
  PulseDot,
  ScalePressable
} from '../../components/ui/Motion';
import { EmptyState, ErrorState, LoadingView } from '../../components/ui/States';
import { CATEGORY_OPTIONS } from '../../constants/item';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { fetchDashboard, fetchItems } from '../../services/item.service';
import { DashboardData, ItemCategory, ItemStatus, TrackedItem } from '../../types/api';
import { formatPrice } from '../../utils/dates';

const EMPTY_ILLUSTRATION = require('../../../assets/images/empty-items.png');

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [allItems, setAllItems] = useState<TrackedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    try {
      setError(null);
      if (isRefresh) setRefreshing(true);
      const [result, itemsRes] = await Promise.all([
        fetchDashboard(10),
        fetchItems({ limit: 100 })
      ]);
      setData(result);
      setAllItems(itemsRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadDashboard(false);
    }, [loadDashboard])
  );

  const openFilteredItems = (status?: ItemStatus) => {
    router.push({
      pathname: '/(tabs)/items',
      params: status ? { status } : {}
    });
  };

  const openQuickAdd = (category: ItemCategory) => {
    router.push({
      pathname: '/(tabs)/add',
      params: { presetCategory: category }
    });
  };

  if (loading && !data) {
    return <LoadingView message="Loading your dashboard..." />;
  }

  if (error && !data) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState message={error} onRetry={() => void loadDashboard(false)} />
      </View>
    );
  }

  const counts = data?.counts ?? { total: 0, safe: 0, expiringSoon: 0, expired: 0 };
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? 'GOOD MORNING' : hour < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING';

  // Compute real estimated recurring renewal spend from user's saved items (INR first, else primary currency)
  const pricedRepeating = allItems.filter(
    (it) => it.price !== null && it.price > 0 && it.repeatCycle !== 'none'
  );
  const dominantCurrency = pricedRepeating[0]?.currency ?? 'INR';
  const monthlyEstimate = pricedRepeating
    .filter((it) => it.currency === dominantCurrency)
    .reduce(
      (sum, it) => sum + (it.repeatCycle === 'monthly' ? it.price! : it.price! / 12),
      0
    );
  const yearlyEstimate = monthlyEstimate * 12;

  const activeCategories = CATEGORY_OPTIONS.map((c) => ({
    ...c,
    count: data?.byCategory[c.value] ?? 0
  }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxCategoryCount = Math.max(1, ...activeCategories.map((c) => c.count));

  const statusSummary =
    counts.total === 0
      ? 'Tap a category below or + to begin.'
      : counts.expired > 0
        ? `${counts.expired} item${counts.expired > 1 ? 's' : ''} past expiry — act now.`
        : counts.expiringSoon > 0
          ? `${counts.expiringSoon} item${counts.expiringSoon > 1 ? 's' : ''} due within 7 days.`
          : 'Everything you track is safe!';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadDashboard(true)}
            tintColor="#FFFFFF"
            colors={[colors.primary]}
          />
        }
      >
        <LinearGradient
          colors={colors.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          {/* Decorative floating glass orbs */}
          <FloatingView amplitude={8} duration={3600} style={styles.orbTopRight}>
            <View style={styles.orbCircleLarge} />
          </FloatingView>
          <FloatingView amplitude={6} duration={3100} style={styles.orbBottomLeft}>
            <View style={styles.orbCircleSmall} />
          </FloatingView>

          <SafeAreaView edges={['top']}>
            <View style={styles.topBar}>
              <View style={styles.brandRow}>
                <View style={styles.brandBadge}>
                  <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
                </View>
                <Text style={styles.brandName}>UseWise</Text>
              </View>

              <ScalePressable onPress={() => setGuideOpen(true)} scaleTo={0.9}>
                <View style={styles.helpBtn}>
                  <Ionicons name="help-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.helpText}>Guide</Text>
                </View>
              </ScalePressable>
            </View>

            <View style={styles.heroMain}>
              <View style={styles.heroTextCol}>
                <Text style={styles.welcomeLabel}>{timeGreeting}</Text>
                <Text style={styles.greeting} numberOfLines={1}>
                  Hi, {firstName}
                </Text>
                <View style={styles.summaryRow}>
                  {counts.expired > 0 ? (
                    <PulseDot color="#FCA5A5" size={6} />
                  ) : counts.expiringSoon > 0 ? (
                    <PulseDot color="#FCD34D" size={6} />
                  ) : null}
                  <Text style={styles.heroSubtitle}>{statusSummary}</Text>
                </View>
              </View>

              <HealthRing
                safe={counts.safe}
                expiringSoon={counts.expiringSoon}
                expired={counts.expired}
                size={94}
              />
            </View>
          </SafeAreaView>
        </LinearGradient>

        {/* Overlapping animated status cards */}
        <FadeSlideIn delay={60} distance={20} style={styles.statsWrap}>
          <ScalePressable
            onPress={() => openFilteredItems('safe')}
            containerStyle={{ flex: 1 }}
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.safe + '40',
                shadowColor: colors.shadow
              }
            ]}
          >
            <View style={[styles.statIconWrap, { backgroundColor: colors.safeSoft }]}>
              <Ionicons name="checkmark-circle" size={20} color={colors.safe} />
            </View>
            <AnimatedCounter value={counts.safe} style={[styles.statCount, { color: colors.safe }]} />
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Safe</Text>
          </ScalePressable>

          <ScalePressable
            onPress={() => openFilteredItems('expiring_soon')}
            containerStyle={{ flex: 1 }}
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.warning + '40',
                shadowColor: colors.shadow
              }
            ]}
          >
            <View style={[styles.statIconWrap, { backgroundColor: colors.warningSoft }]}>
              <Ionicons name="time" size={20} color={colors.warning} />
            </View>
            <AnimatedCounter
              value={counts.expiringSoon}
              style={[styles.statCount, { color: colors.warning }]}
            />
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Soon</Text>
          </ScalePressable>

          <ScalePressable
            onPress={() => openFilteredItems('expired')}
            containerStyle={{ flex: 1 }}
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.danger + '40',
                shadowColor: colors.shadow
              }
            ]}
          >
            <View style={[styles.statIconWrap, { backgroundColor: colors.dangerSoft }]}>
              <Ionicons name="alert-circle" size={20} color={colors.danger} />
            </View>
            <AnimatedCounter
              value={counts.expired}
              style={[styles.statCount, { color: colors.danger }]}
            />
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Expired</Text>
          </ScalePressable>
        </FadeSlideIn>

        {/* Real Money Saved Card (shown when user marks items as used) */}
        {(data?.savings?.usedCount ?? 0) > 0 ? (
          <FadeSlideIn delay={102} style={{ paddingHorizontal: 16, marginBottom: 14 }}>
            <View
              style={[
                styles.savingsCard,
                { backgroundColor: colors.safeSoft, borderColor: colors.safe + '44' }
              ]}
            >
              <View style={[styles.savingsIcon, { backgroundColor: colors.safe }]}>
                <Ionicons name="trophy" size={20} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 10.5, fontWeight: '800', color: colors.safe, letterSpacing: 0.8 }}>
                  MONEY SAVED FROM WASTE
                </Text>
                <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text }}>
                  {formatPrice(data?.savings?.savedAmount ?? 0, dominantCurrency)}
                </Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  {data?.savings?.usedBeforeExpiryCount ?? 0} item
                  {(data?.savings?.usedBeforeExpiryCount ?? 0) === 1 ? '' : 's'} used before expiry!
                </Text>
              </View>
            </View>
          </FadeSlideIn>
        ) : null}

        {/* Interactive 7-day Upcoming Expiry Calendar Strip */}
        <WeekStrip items={allItems} />

        {/* Real Renewal Spending Summary (only shown when user has repeating priced items) */}
        {monthlyEstimate > 0 ? (
          <FadeSlideIn delay={110} style={{ paddingHorizontal: 16, marginBottom: 18 }}>
            <LinearGradient
              colors={colors.heroGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.spendCard}
            >
              <View style={styles.spendLeft}>
                <Text style={styles.spendLabel}>ESTIMATED RENEWAL SPEND</Text>
                <Text style={styles.spendValue}>
                  {formatPrice(monthlyEstimate, dominantCurrency)} / mo
                </Text>
                <Text style={styles.spendSub}>
                  {formatPrice(yearlyEstimate, dominantCurrency)} per year across{' '}
                  {pricedRepeating.length} recurring item
                  {pricedRepeating.length > 1 ? 's' : ''}
                </Text>
              </View>
              <View style={styles.spendIcon}>
                <Ionicons name="wallet-outline" size={24} color="#FFFFFF" />
              </View>
            </LinearGradient>
          </FadeSlideIn>
        ) : null}

        {/* Quick-Add Categories */}
        <FadeSlideIn delay={140} distance={16} style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Add</Text>
            <Text style={[styles.sectionHint, { color: colors.textMuted }]}>Tap any category</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRow}
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <ScalePressable
                key={cat.value}
                onPress={() => openQuickAdd(cat.value)}
                scaleTo={0.94}
                style={[
                  styles.quickTile,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    shadowColor: colors.shadow
                  }
                ]}
              >
                <CategoryArt category={cat.value} size={50} rounded={15} />
                <Text style={[styles.quickLabel, { color: colors.text, marginTop: 8 }]}>
                  {cat.label}
                </Text>
                <Text style={[styles.quickExample, { color: colors.textMuted }]} numberOfLines={1}>
                  {cat.example.split(',')[0]}
                </Text>
              </ScalePressable>
            ))}
          </ScrollView>
        </FadeSlideIn>

        {/* Upcoming Items or Visual Getting Started Card */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Upcoming &amp; Urgent</Text>
            {counts.total > 0 ? (
              <Pressable onPress={() => openFilteredItems()} hitSlop={8}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>
                  See all ({counts.total})
                </Text>
              </Pressable>
            ) : null}
          </View>

          {error ? (
            <View style={[styles.inlineError, { backgroundColor: colors.dangerSoft }]}>
              <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text>
            </View>
          ) : null}

          {!data || data.upcoming.length === 0 ? (
            <View
              style={[
                styles.onboardingCard,
                { backgroundColor: colors.surface, borderColor: colors.border }
              ]}
            >
              <EmptyState
                icon="sparkles-outline"
                image={EMPTY_ILLUSTRATION}
                title="Ready to track your life"
                message="Pick anything with a deadline — groceries, tablets, passport, Netflix, or bike insurance — and we'll alert you before it expires."
                actionLabel="Add First Item"
                onAction={() => router.push('/(tabs)/add')}
              />

              <View style={[styles.miniSteps, { borderTopColor: colors.border }]}>
                <View style={styles.miniStepRow}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.safe} />
                  <Text style={[styles.miniStepText, { color: colors.textSecondary }]}>
                    Green = Safe (more than 7 days left)
                  </Text>
                </View>
                <View style={styles.miniStepRow}>
                  <Ionicons name="time" size={16} color={colors.warning} />
                  <Text style={[styles.miniStepText, { color: colors.textSecondary }]}>
                    Orange = Expiring Soon (0–7 days)
                  </Text>
                </View>
                <View style={styles.miniStepRow}>
                  <Ionicons name="alert-circle" size={16} color={colors.danger} />
                  <Text style={[styles.miniStepText, { color: colors.textSecondary }]}>
                    Red = Expired (needs renewal)
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            data.upcoming.map((item, idx) => (
              <ItemCard
                key={item.id}
                item={item}
                index={idx}
                onPress={() => router.push(`/item/${item.id}`)}
              />
            ))
          )}
        </View>

        {/* Category Breakdown Bars (real live counts) */}
        {activeCategories.length > 0 ? (
          <FadeSlideIn delay={180} style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>By Category</Text>
              <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
                {counts.total} total
              </Text>
            </View>
            <View
              style={[
                styles.breakdownCard,
                { backgroundColor: colors.surface, borderColor: colors.border }
              ]}
            >
              {activeCategories.map((cat) => (
                <View key={cat.value} style={styles.barRow}>
                  <View style={styles.barLabelWrap}>
                    <CategoryArt category={cat.value} size={24} rounded={8} />
                    <Text style={[styles.barLabel, { color: colors.text }]} numberOfLines={1}>
                      {cat.label}
                    </Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: colors.surfaceAlt }]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.max(12, Math.round((cat.count / maxCategoryCount) * 100))}%`,
                          backgroundColor: cat.color
                        }
                      ]}
                    />
                  </View>
                  <Text style={[styles.barCount, { color: colors.textSecondary }]}>
                    {cat.count}
                  </Text>
                </View>
              ))}
            </View>
          </FadeSlideIn>
        ) : null}
      </ScrollView>

      <HowItWorksModal
        visible={guideOpen}
        onClose={() => setGuideOpen(false)}
        onStartAdding={() => router.push('/(tabs)/add')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 110
  },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 56,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden'
  },
  orbTopRight: {
    position: 'absolute',
    right: -35,
    top: -30
  },
  orbCircleLarge: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255,255,255,0.09)'
  },
  orbBottomLeft: {
    position: 'absolute',
    left: -25,
    bottom: 10
  },
  orbCircleSmall: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(94,234,212,0.12)'
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 18
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  brandBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  brandName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.2
  },
  helpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999
  },
  helpText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  heroMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  heroTextCol: {
    flex: 1
  },
  welcomeLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 3
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginBottom: 6
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  heroSubtitle: {
    flex: 1,
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13.5,
    lineHeight: 19
  },
  statsWrap: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: -36,
    marginBottom: 22
  },
  statCard: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6
  },
  statCount: {
    fontSize: 24,
    fontWeight: '800'
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 1
  },
  sectionBlock: {
    paddingHorizontal: 16,
    marginBottom: 20
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800'
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: '600'
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700'
  },
  quickRow: {
    gap: 10,
    paddingRight: 8
  },
  quickTile: {
    width: 96,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '800'
  },
  quickExample: {
    fontSize: 10.5,
    marginTop: 2
  },
  onboardingCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden'
  },
  miniSteps: {
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 8
  },
  miniStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  miniStepText: {
    fontSize: 13,
    fontWeight: '600'
  },
  inlineError: {
    padding: 10,
    borderRadius: 12,
    marginBottom: 12
  },
  savingsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  savingsIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  spendCard: {
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  spendLeft: {
    flex: 1
  },
  spendLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1
  },
  spendValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 2
  },
  spendSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 2
  },
  spendIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  breakdownCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  barLabelWrap: {
    width: 102,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  barLabel: {
    fontSize: 12.5,
    fontWeight: '700'
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    overflow: 'hidden'
  },
  barFill: {
    height: '100%',
    borderRadius: 999
  },
  barCount: {
    width: 24,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '800'
  }
});
