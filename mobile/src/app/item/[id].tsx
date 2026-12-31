import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { CategoryArt } from '../../components/CategoryArt';
import { StatusBadge } from '../../components/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { FadeSlideIn } from '../../components/ui/Motion';
import { ErrorState, LoadingView } from '../../components/ui/States';
import { CATEGORY_META_MAP, formatReminderLabel } from '../../constants/item';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { deleteItem, fetchItemById, renewItem, toggleItemUsed } from '../../services/item.service';
import { cancelItemReminders, scheduleItemReminders } from '../../services/notifications';
import { TrackedItem } from '../../types/api';
import {
  dateToLocalDateString,
  formatDaysRemaining,
  formatDisplayDate,
  formatPrice,
  parseDateStringLocal
} from '../../utils/dates';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();
  const { user } = useAuth();

  const [item, setItem] = useState<TrackedItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Renew modal
  const [renewVisible, setRenewVisible] = useState(false);
  const [renewDate, setRenewDate] = useState<string>('');
  const [showRenewPicker, setShowRenewPicker] = useState(false);
  const [renewNote, setRenewNote] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setError(null);
      const data = await fetchItemById(id);
      setItem(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load item.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const openRenewFlow = () => {
    if (!item) return;
    const base = new Date();
    base.setFullYear(base.getFullYear() + 1);
    setRenewDate(dateToLocalDateString(base));
    setRenewNote('');
    setRenewVisible(true);
  };

  const confirmRenew = async () => {
    if (!item) return;
    setBusy(true);
    try {
      const updated = await renewItem(item.id, {
        ...(item.repeatCycle === 'none' ? { newExpiryDate: renewDate } : {}),
        note: renewNote.trim()
      });
      setItem(updated);
      setRenewVisible(false);
      if (user && updated.notificationsEnabled) {
        await scheduleItemReminders(updated, user.preferences, false);
      }
      Alert.alert('Renewed!', `Next expiry date is ${formatDisplayDate(updated.expiryDate)}.`);
    } catch (err) {
      Alert.alert('Could not renew', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleUsed = async () => {
    if (!item) return;
    setBusy(true);
    try {
      const updated = await toggleItemUsed(item.id);
      setItem(updated);
      if (updated.isUsed) {
        await cancelItemReminders(updated.id);
        Alert.alert(
          'Marked as Used!',
          updated.price
            ? `Great job! You saved ${formatPrice(updated.price, updated.currency)} before expiry!`
            : 'Great job finishing this item before expiry!'
        );
      } else if (user && updated.notificationsEnabled) {
        await scheduleItemReminders(updated, user.preferences, false);
      }
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Could not update item.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = () => {
    if (!item) return;
    Alert.alert('Delete Item', `Remove "${item.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setBusy(true);
            try {
              await deleteItem(item.id);
              await cancelItemReminders(item.id);
              router.back();
            } catch (err) {
              Alert.alert('Error', err instanceof Error ? err.message : 'Could not delete item.');
            } finally {
              setBusy(false);
            }
          })();
        }
      }
    ]);
  };

  if (loading) {
    return <LoadingView message="Loading item..." />;
  }

  if (error || !item) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
        <ErrorState message={error ?? 'Item not found.'} onRetry={() => void load()} />
      </View>
    );
  }

  const meta = CATEGORY_META_MAP[item.category];
  const priceText = formatPrice(item.price, item.currency);
  const history = item.renewalHistory ?? [];
  const statusColor =
    item.status === 'expired'
      ? colors.danger
      : item.status === 'expiring_soon'
        ? colors.warning
        : colors.safe;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: item.name }} />

      {item.photo ? (
        <FadeSlideIn>
          <Image source={{ uri: item.photo }} style={styles.heroImage} />
        </FadeSlideIn>
      ) : null}

      <FadeSlideIn delay={40}>
        <LinearGradient
          colors={
            item.status === 'expired'
              ? ['#991B1B', '#DC2626']
              : item.status === 'expiring_soon'
                ? ['#B45309', '#F59E0B']
                : colors.heroGradient
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTop}>
            <CategoryArt category={item.category} size={56} rounded={17} />
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>{item.name}</Text>
              <Text style={styles.heroCat}>{item.category}</Text>
            </View>
            <StatusBadge status={item.status} />
          </View>

          <View style={styles.countdownRow}>
            <View>
              <Text style={styles.expiryLabel}>EXPIRY / RENEWAL DATE</Text>
              <Text style={styles.expiryDate}>{formatDisplayDate(item.expiryDate)}</Text>
            </View>
            <View style={styles.daysBadge}>
              <Text style={styles.daysBadgeText}>
                {formatDaysRemaining(item.daysRemaining)}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </FadeSlideIn>

      <FadeSlideIn delay={100}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <View style={[styles.miniIcon, { backgroundColor: isDark ? meta.softDark : meta.softLight }]}>
                <Ionicons name="repeat-outline" size={16} color={meta.color} />
              </View>
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Repeat Cycle</Text>
            </View>
            <Text style={[styles.detailValue, { color: colors.text, textTransform: 'capitalize' }]}>
              {item.repeatCycle === 'none' ? 'One-time' : item.repeatCycle}
            </Text>
          </View>

          {priceText ? (
            <View style={styles.detailRow}>
              <View style={styles.detailLeft}>
                <View style={[styles.miniIcon, { backgroundColor: colors.safeSoft }]}>
                  <Ionicons name="cash-outline" size={16} color={colors.safe} />
                </View>
                <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Price</Text>
              </View>
              <Text style={[styles.detailValue, { color: colors.text }]}>{priceText}</Text>
            </View>
          ) : null}

          <View style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <View style={[styles.miniIcon, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="notifications-outline" size={16} color={colors.primary} />
              </View>
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Reminders</Text>
            </View>
            <Text
              style={[
                styles.detailValue,
                { color: colors.text, textAlign: 'right', flex: 1, marginLeft: 12 }
              ]}
            >
              {item.notificationsEnabled && item.reminderDays.length > 0
                ? item.reminderDays.map(formatReminderLabel).join(', ')
                : 'Off'}
            </Text>
          </View>

          {item.notes ? (
            <View style={[styles.notesBox, { borderTopColor: colors.border }]}>
              <Text style={[styles.detailLabel, { color: colors.textMuted, marginBottom: 4 }]}>
                Notes
              </Text>
              <Text style={[styles.notesText, { color: colors.textSecondary }]}>{item.notes}</Text>
            </View>
          ) : null}
        </View>
      </FadeSlideIn>

      <FadeSlideIn delay={150}>
        <Button
          title="Mark as Renewed"
          onPress={openRenewFlow}
          loading={busy}
          style={{ marginBottom: 10 }}
        />

        <Button
          title={item.isUsed ? 'Restore as Active' : 'Mark as Used (Saved!)'}
          variant="secondary"
          onPress={() => void handleToggleUsed()}
          disabled={busy}
          style={{ marginBottom: 10 }}
        />

        <View style={styles.actionRow}>
          <Button
            title="Edit"
            variant="outline"
            onPress={() => router.push(`/item/edit/${item.id}`)}
            style={{ flex: 1 }}
          />
          <Button
            title="Delete"
            variant="danger"
            onPress={handleDelete}
            disabled={busy}
            style={{ flex: 1 }}
          />
        </View>
      </FadeSlideIn>

      <FadeSlideIn delay={200}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Renewal Timeline ({history.length})
        </Text>
        {history.length === 0 ? (
          <View
            style={[
              styles.emptyHistory,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
          >
            <Ionicons name="time-outline" size={20} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, fontSize: 13, flex: 1 }}>
              No renewals logged yet. Tap "Mark as Renewed" whenever you replace or renew this item.
            </Text>
          </View>
        ) : (
          history.map((entry, idx) => (
            <View key={entry.id} style={styles.timelineItem}>
              <View style={styles.timelineTrack}>
                <View style={[styles.timelineDot, { backgroundColor: statusColor }]} />
                {idx < history.length - 1 ? (
                  <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />
                ) : null}
              </View>
              <View
                style={[
                  styles.historyCard,
                  { backgroundColor: colors.surface, borderColor: colors.border }
                ]}
              >
                <View style={styles.historyTop}>
                  <Text style={[styles.historyDates, { color: colors.text }]}>
                    {formatDisplayDate(entry.previousExpiryDate)} &rarr;{' '}
                    {formatDisplayDate(entry.newExpiryDate)}
                  </Text>
                  <Text style={[styles.historyMeta, { color: colors.textMuted }]}>
                    {new Date(entry.renewedAt).toLocaleDateString()}
                  </Text>
                </View>
                {entry.note ? (
                  <Text style={[styles.historyNote, { color: colors.textSecondary }]}>
                    {entry.note}
                  </Text>
                ) : null}
              </View>
            </View>
          ))
        )}
      </FadeSlideIn>

      <Modal visible={renewVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Mark as Renewed</Text>
            <Text style={[styles.modalSub, { color: colors.textMuted }]}>
              {item.repeatCycle === 'none'
                ? 'Choose the new expiry date for this item.'
                : `Moves expiry date forward by 1 ${item.repeatCycle === 'monthly' ? 'month' : 'year'} and saves history.`}
            </Text>

            {item.repeatCycle === 'none' ? (
              <>
                <Pressable
                  onPress={() => setShowRenewPicker(true)}
                  style={[
                    styles.dateBtn,
                    { backgroundColor: colors.background, borderColor: colors.border }
                  ]}
                >
                  <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                  <Text style={{ color: colors.text, fontWeight: '700', flex: 1 }}>
                    {formatDisplayDate(renewDate)} ({renewDate})
                  </Text>
                </Pressable>
                {showRenewPicker ? (
                  <DateTimePicker
                    value={parseDateStringLocal(renewDate)}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(_e, date) => {
                      setShowRenewPicker(Platform.OS === 'ios');
                      if (date) setRenewDate(dateToLocalDateString(date));
                    }}
                  />
                ) : null}
              </>
            ) : null}

            <Input
              label="Note (optional)"
              placeholder="e.g., Paid online, receipt #123"
              value={renewNote}
              onChangeText={setRenewNote}
              maxLength={300}
            />

            <View style={styles.actionRow}>
              <Button
                title="Cancel"
                variant="secondary"
                onPress={() => setRenewVisible(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Confirm"
                onPress={() => void confirmRenew()}
                loading={busy}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 42
  },
  heroImage: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    marginBottom: 14
  },
  heroCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 14
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18
  },
  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800'
  },
  heroCat: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    marginTop: 2
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 14,
    padding: 14
  },
  expiryLabel: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
    marginBottom: 2
  },
  expiryDate: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800'
  },
  daysBadge: {
    backgroundColor: 'rgba(255,255,255,0.24)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999
  },
  daysBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800'
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  miniIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center'
  },
  detailLabel: {
    fontSize: 13.5,
    fontWeight: '600'
  },
  detailValue: {
    fontSize: 13.5,
    fontWeight: '800'
  },
  notesBox: {
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 12
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12
  },
  emptyHistory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 10
  },
  timelineTrack: {
    alignItems: 'center',
    width: 14,
    paddingTop: 18
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4
  },
  historyCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8
  },
  historyDates: {
    fontSize: 13.5,
    fontWeight: '800',
    flex: 1
  },
  historyMeta: {
    fontSize: 11.5
  },
  historyNote: {
    fontSize: 13,
    marginTop: 6
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3,12,16,0.6)',
    justifyContent: 'center',
    padding: 20
  },
  modalCard: {
    borderRadius: 22,
    padding: 22
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6
  },
  modalSub: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginBottom: 14
  }
});
