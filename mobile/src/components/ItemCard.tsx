import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { TrackedItem } from '../types/api';
import { formatDaysRemaining, formatDisplayDate, formatPrice } from '../utils/dates';
import { CategoryArt } from './CategoryArt';
import { StatusBadge } from './StatusBadge';
import { FadeSlideIn, ScalePressable } from './ui/Motion';

export function ItemCard({
  item,
  onPress,
  index = 0
}: {
  item: TrackedItem;
  onPress: () => void;
  index?: number;
}) {
  const { colors } = useTheme();
  const formattedPrice = formatPrice(item.price, item.currency);

  const statusColor =
    item.status === 'expired'
      ? colors.danger
      : item.status === 'expiring_soon'
        ? colors.warning
        : colors.safe;

  const urgencyRatio =
    item.daysRemaining <= 0
      ? 1
      : item.daysRemaining >= 30
        ? 0.14
        : Math.max(0.14, 1 - item.daysRemaining / 30);

  return (
    <FadeSlideIn delay={Math.min(index * 50, 280)} distance={14}>
      <ScalePressable onPress={onPress} scaleTo={0.975}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              shadowColor: colors.shadow
            }
          ]}
        >
          <View style={[styles.accentStrip, { backgroundColor: statusColor }]} />

          <View style={styles.inner}>
            <View style={styles.topRow}>
              <CategoryArt category={item.category} size={50} rounded={15} />

              <View style={styles.titleBlock}>
                <View style={styles.nameLine}>
                  <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {item.hasPhoto ? (
                    <Ionicons name="image-outline" size={14} color={colors.textMuted} />
                  ) : null}
                </View>
                <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
                  {item.category}
                  {item.repeatCycle !== 'none' ? ` · ${item.repeatCycle}` : ''}
                  {formattedPrice ? ` · ${formattedPrice}` : ''}
                </Text>
              </View>

              <StatusBadge status={item.status} />
            </View>

            <View style={styles.bottomRow}>
              <View style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {formatDisplayDate(item.expiryDate)}
                </Text>
              </View>
              <Text style={[styles.daysLeft, { color: statusColor }]}>
                {formatDaysRemaining(item.daysRemaining)}
              </Text>
            </View>

            <View style={[styles.progressTrack, { backgroundColor: colors.surfaceAlt }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.round(urgencyRatio * 100)}%`,
                    backgroundColor: statusColor
                  }
                ]}
              />
            </View>
          </View>
        </View>
      </ScalePressable>
    </FadeSlideIn>
  );
}

/**
 * Sleek 2-column visual Gallery Card used when the user toggles Grid View in All Items.
 */
export function ItemGridCard({
  item,
  onPress,
  index = 0
}: {
  item: TrackedItem;
  onPress: () => void;
  index?: number;
}) {
  const { colors } = useTheme();
  const statusColor =
    item.status === 'expired'
      ? colors.danger
      : item.status === 'expiring_soon'
        ? colors.warning
        : colors.safe;
  const formattedPrice = formatPrice(item.price, item.currency);

  return (
    <FadeSlideIn delay={Math.min(index * 45, 260)} distance={14} style={{ flex: 1 }}>
      <ScalePressable onPress={onPress} scaleTo={0.95} containerStyle={{ flex: 1 }}>
        <View
          style={[
            styles.gridCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              shadowColor: colors.shadow
            }
          ]}
        >
          <View style={styles.gridTop}>
            <CategoryArt category={item.category} size={56} rounded={17} />
            <View style={[styles.gridStatusDot, { backgroundColor: statusColor }]} />
          </View>

          <Text style={[styles.gridTitle, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.gridCat, { color: colors.textMuted }]} numberOfLines={1}>
            {item.category}
            {formattedPrice ? ` · ${formattedPrice}` : ''}
          </Text>

          <View style={[styles.gridPill, { backgroundColor: statusColor + '1A' }]}>
            <Text style={[styles.gridDays, { color: statusColor }]} numberOfLines={1}>
              {formatDaysRemaining(item.daysRemaining)}
            </Text>
          </View>
          <Text style={[styles.gridDate, { color: colors.textSecondary }]}>
            {formatDisplayDate(item.expiryDate)}
          </Text>
        </View>
      </ScalePressable>
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3
  },
  accentStrip: {
    width: 5
  },
  inner: {
    flex: 1,
    padding: 13
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 10
  },
  titleBlock: {
    flex: 1
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  title: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '800'
  },
  meta: {
    fontSize: 12,
    marginTop: 2,
    textTransform: 'capitalize'
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  date: {
    fontSize: 12.5,
    fontWeight: '600'
  },
  daysLeft: {
    fontSize: 12,
    fontWeight: '800'
  },
  progressTrack: {
    height: 5,
    borderRadius: 999,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: 999
  },
  gridCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3
  },
  gridTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  gridStatusDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5
  },
  gridTitle: {
    fontSize: 15,
    fontWeight: '800'
  },
  gridCat: {
    fontSize: 11.5,
    marginTop: 2,
    marginBottom: 8
  },
  gridPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 5
  },
  gridDays: {
    fontSize: 11,
    fontWeight: '800'
  },
  gridDate: {
    fontSize: 11.5,
    fontWeight: '600'
  }
});
