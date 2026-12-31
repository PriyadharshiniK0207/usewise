import React, { useState } from 'react';
import {
  Alert,
  Linking,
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
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HowItWorksModal } from '../../components/HowItWorksModal';
import { ThemePickerModal } from '../../components/ThemePickerModal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { FadeSlideIn, FloatingView, ScalePressable } from '../../components/ui/Motion';
import { formatReminderLabel, REMINDER_DAY_PRESETS } from '../../constants/item';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { fetchItems } from '../../services/item.service';
import { ACCENT_THEMES } from '../../theme/colors';
import { exportItemsToCsv } from '../../utils/exportCsv';
import { API_BASE_URL } from '../../services/api';
import { ensureNotificationSetup, sendTestNotification } from '../../services/notifications';
import * as userService from '../../services/user.service';
import { ThemeOption } from '../../types/api';
import { formatTime } from '../../utils/dates';

const THEME_OPTIONS: Array<{ value: ThemeOption; label: string; icon: 'phone-portrait-outline' | 'sunny-outline' | 'moon-outline' }> = [
  { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' }
];

export default function SettingsScreen() {
  const {
    colors,
    themePreference,
    setLocalThemeMode,
    accentTheme,
    customHex,
    setAccentTheme
  } = useTheme();
  const { user, signOut, updatePreferences, setUser, deleteAccount } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);

  // Change password modal
  const [pwModalVisible, setPwModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  // Delete account modal
  const [delModalVisible, setDelModalVisible] = useState(false);
  const [delPassword, setDelPassword] = useState('');
  const [delLoading, setDelLoading] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);

  if (!user) return null;

  const pickerDate = new Date();
  pickerDate.setHours(user.preferences.notificationHour, user.preferences.notificationMinute, 0, 0);

  const handleThemeChange = (theme: ThemeOption) => {
    // Instant 0ms local switch — NEVER block buttons waiting for network!
    void setLocalThemeMode(theme);
    void updatePreferences({ theme }).catch(() => undefined);
  };

  const handleTimeChange = async (selectedDate?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (!selectedDate) return;

    try {
      setSavingPrefs(true);
      await ensureNotificationSetup(true);
      await updatePreferences({
        notificationHour: selectedDate.getHours(),
        notificationMinute: selectedDate.getMinutes()
      });
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Could not save notification time.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const toggleDefaultReminderDay = async (day: number) => {
    const current = user.preferences.defaultReminderDays;
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort((a, b) => b - a).slice(0, 6);

    try {
      setSavingPrefs(true);
      await updatePreferences({ defaultReminderDays: next });
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Could not update reminders.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleChangePassword = async () => {
    setPwError(null);
    if (!currentPassword || newPassword.length < 8) {
      setPwError('Enter your current password and a new password (min 8 characters).');
      return;
    }
    setPwLoading(true);
    try {
      const updated = await userService.changePassword({ currentPassword, newPassword });
      setUser(updated);
      setPwModalVisible(false);
      setCurrentPassword('');
      setNewPassword('');
      Alert.alert('Password updated', 'Your password has been changed securely.');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Could not change password.');
    } finally {
      setPwLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDelError(null);
    if (!delPassword) {
      setDelError('Please enter your password to confirm deletion.');
      return;
    }
    setDelLoading(true);
    try {
      await deleteAccount(delPassword);
      setDelModalVisible(false);
      router.replace('/(auth)/login');
    } catch (err) {
      setDelError(err instanceof Error ? err.message : 'Could not delete account.');
    } finally {
      setDelLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign out', 'Do you want to sign out of UseWise on this device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          void signOut().then(() => router.replace('/(auth)/login'));
        }
      }
    ]);
  };

  const handleTestNotification = async () => {
    const result = await sendTestNotification();
    if (result.ok) {
      Alert.alert(
        'Test alert scheduled!',
        'Watch your phone notification bar — an alert will appear in 3 seconds.'
      );
    } else {
      Alert.alert(
        'Could not send alert',
        result.error ?? 'Please enable notifications for Expo Go / UseWise in Android Settings.'
      );
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await fetchItems({ limit: 100 });
      if (res.items.length === 0) {
        Alert.alert('Nothing to export', 'Add at least one item before exporting.');
        return;
      }
      await exportItemsToCsv(res.items);
    } catch (err) {
      Alert.alert(
        'Export failed',
        err instanceof Error ? err.message : 'Unable to export backup right now.'
      );
    } finally {
      setExporting(false);
    }
  };

  const openLegalUrl = (path: string) => {
    void Linking.openURL(`${API_BASE_URL}${path}`).catch(() => {
      Alert.alert('Unable to open link', `Visit ${API_BASE_URL}${path} in your browser.`);
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={colors.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <FloatingView amplitude={7} duration={3400} style={styles.orb}>
            <View style={styles.orbCircle} />
          </FloatingView>
          <SafeAreaView edges={['top']}>
            <Text style={styles.headerTitle}>Settings</Text>
            <View style={styles.profileRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.name.slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {user.name}
                </Text>
                <Text style={styles.profileEmail} numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.body}>
          <FadeSlideIn delay={40}>
            <ScalePressable
              onPress={() => setGuideOpen(true)}
              style={[
                styles.guideBanner,
                { backgroundColor: colors.primarySoft, borderColor: colors.primary + '44' }
              ]}
            >
              <View style={[styles.guideIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="sparkles" size={18} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.guideTitle, { color: colors.text }]}>
                  How UseWise Works
                </Text>
                <Text style={[styles.guideSub, { color: colors.textSecondary }]}>
                  Quick 4-step guide &amp; tips
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.primary} />
            </ScalePressable>
          </FadeSlideIn>

          <FadeSlideIn delay={90}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>APPEARANCE &amp; THEME</Text>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {/* Live miniature theme preview card */}
              <LinearGradient
                colors={colors.heroGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.previewCard}
              >
                <View style={styles.previewLeft}>
                  <Text style={styles.previewKicker}>LIVE PREVIEW</Text>
                  <Text style={styles.previewTitle}>
                    {themePreference === 'dark'
                      ? 'Dark'
                      : themePreference === 'light'
                        ? 'Light'
                        : 'System'}{' '}
                    · {accentTheme === 'custom' ? customHex : accentTheme.toUpperCase()}
                  </Text>
                </View>
                <View style={styles.previewPill}>
                  <Ionicons name="sparkles" size={14} color="#FFFFFF" />
                  <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>Active</Text>
                </View>
              </LinearGradient>

              <Text style={[styles.subCardLabel, { color: colors.textSecondary }]}>Mode</Text>
              <View style={styles.segmentRow}>
                {THEME_OPTIONS.map((opt) => {
                  const active = themePreference === opt.value;
                  return (
                    <ScalePressable
                      key={opt.value}
                      scaleTo={0.94}
                      containerStyle={{ flex: 1 }}
                      onPress={() => handleThemeChange(opt.value)}
                      style={[
                        styles.segmentBtn,
                        {
                          backgroundColor: active ? colors.primary : colors.background,
                          borderColor: active ? colors.primary : colors.border
                        }
                      ]}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={16}
                        color={active ? colors.primaryText : colors.textSecondary}
                      />
                      <Text
                        style={{
                          fontSize: 12.5,
                          fontWeight: '800',
                          color: active ? colors.primaryText : colors.textSecondary
                        }}
                      >
                        {opt.label}
                      </Text>
                    </ScalePressable>
                  );
                })}
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={styles.themeHeaderRow}>
                <Text style={[styles.subCardLabel, { color: colors.textSecondary, marginBottom: 0 }]}>
                  Color Theme ({accentTheme === 'custom' ? customHex : '12 presets + custom'})
                </Text>
                <Pressable
                  onPress={() => setThemeModalOpen(true)}
                  style={[styles.customBtn, { backgroundColor: colors.primarySoft }]}
                >
                  <Ionicons name="color-palette-outline" size={14} color={colors.primary} />
                  <Text style={[styles.customBtnText, { color: colors.primary }]}>All Colors</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.swatchScroll}
              >
                {ACCENT_THEMES.map((preset) => {
                  const active = accentTheme === preset.id;
                  return (
                    <ScalePressable
                      key={preset.id}
                      scaleTo={0.9}
                      onPress={() => void setAccentTheme(preset.id)}
                      style={styles.swatchItemScroll}
                    >
                      <LinearGradient
                        colors={[preset.swatch, preset.swatchSecondary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[
                          styles.swatchCircle,
                          active
                            ? { borderWidth: 3, borderColor: colors.text }
                            : { borderWidth: 2, borderColor: 'transparent' }
                        ]}
                      >
                        {active ? (
                          <Ionicons name="checkmark" size={19} color="#FFFFFF" />
                        ) : null}
                      </LinearGradient>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: active ? '800' : '600',
                          color: active ? colors.text : colors.textMuted,
                          marginTop: 4
                        }}
                      >
                        {preset.name}
                      </Text>
                    </ScalePressable>
                  );
                })}
                <ScalePressable
                  scaleTo={0.9}
                  onPress={() => setThemeModalOpen(true)}
                  style={styles.swatchItemScroll}
                >
                  <LinearGradient
                    colors={['#EC4899', '#8B5CF6', '#06B6D4']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.swatchCircle,
                      accentTheme === 'custom'
                        ? { borderWidth: 3, borderColor: colors.text }
                        : { borderWidth: 2, borderColor: 'transparent' }
                    ]}
                  >
                    <Ionicons name="add" size={22} color="#FFFFFF" />
                  </LinearGradient>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: accentTheme === 'custom' ? '800' : '600',
                      color: accentTheme === 'custom' ? colors.text : colors.textMuted,
                      marginTop: 4
                    }}
                  >
                    Custom
                  </Text>
                </ScalePressable>
              </ScrollView>
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={140}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>NOTIFICATIONS</Text>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Pressable style={styles.rowItem} onPress={() => setShowTimePicker(true)}>
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: '#DBEAFE' }]}>
                    <Ionicons name="alarm-outline" size={18} color="#2563EB" />
                  </View>
                  <View>
                    <Text style={[styles.rowTitle, { color: colors.text }]}>Reminder Time</Text>
                    <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                      Daily local alert time
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    styles.valueBadge,
                    { color: colors.primary, backgroundColor: colors.primarySoft }
                  ]}
                >
                  {formatTime(
                    user.preferences.notificationHour,
                    user.preferences.notificationMinute
                  )}
                </Text>
              </Pressable>

              {showTimePicker ? (
                <DateTimePicker
                  value={pickerDate}
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(_e, date) => void handleTimeChange(date)}
                />
              ) : null}

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <Text style={[styles.rowTitle, { color: colors.text, marginBottom: 10 }]}>
                Default Reminder Days
              </Text>
              <View style={styles.chipWrap}>
                {REMINDER_DAY_PRESETS.map((day) => {
                  const active = user.preferences.defaultReminderDays.includes(day);
                  return (
                    <ScalePressable
                      key={day}
                      disabled={savingPrefs}
                      scaleTo={0.94}
                      onPress={() => void toggleDefaultReminderDay(day)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? colors.primarySoft : colors.background,
                          borderColor: active ? colors.primary : colors.border
                        }
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '700',
                          color: active ? colors.primary : colors.textMuted
                        }}
                      >
                        {formatReminderLabel(day)}
                      </Text>
                    </ScalePressable>
                  );
                })}
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <Pressable style={styles.rowItem} onPress={() => void handleTestNotification()}>
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: colors.primarySoft }]}>
                    <Ionicons name="notifications-outline" size={18} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={[styles.rowTitle, { color: colors.text }]}>Send Test Alert</Text>
                    <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                      Preview a reminder in 2 seconds
                    </Text>
                  </View>
                </View>
                <Ionicons name="paper-plane-outline" size={18} color={colors.primary} />
              </Pressable>
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={190}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
              {t('language').toUpperCase()} &amp; {t('dataBackup')}
            </Text>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.rowItem}>
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: '#E0E7FF' }]}>
                    <Ionicons name="language-outline" size={18} color="#4F46E5" />
                  </View>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{t('language')}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Pressable
                    onPress={() => setLanguage('en')}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: language === 'en' ? colors.primary : colors.background,
                      borderWidth: 1,
                      borderColor: language === 'en' ? colors.primary : colors.border
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '800',
                        color: language === 'en' ? colors.primaryText : colors.textSecondary
                      }}
                    >
                      EN
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setLanguage('ta')}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: language === 'ta' ? colors.primary : colors.background,
                      borderWidth: 1,
                      borderColor: language === 'ta' ? colors.primary : colors.border
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '800',
                        color: language === 'ta' ? colors.primaryText : colors.textSecondary
                      }}
                    >
                      தமிழ்
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <Pressable
                style={styles.rowItem}
                disabled={exporting}
                onPress={() => void handleExportCsv()}
              >
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: '#DCFCE7' }]}>
                    <Ionicons name="download-outline" size={18} color="#16A34A" />
                  </View>
                  <View>
                    <Text style={[styles.rowTitle, { color: colors.text }]}>
                      {exporting ? 'Exporting...' : t('exportCsv')}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                      {t('exportCsvSub')}
                    </Text>
                  </View>
                </View>
                <Ionicons name="share-outline" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={220}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
              {t('securityLegal')}
            </Text>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Pressable style={styles.rowItem} onPress={() => setPwModalVisible(true)}>
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: '#EDE9FE' }]}>
                    <Ionicons name="key-outline" size={18} color="#7C3AED" />
                  </View>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>Change Password</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <Pressable style={styles.rowItem} onPress={() => openLegalUrl('/privacy')}>
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: '#D1FAE5' }]}>
                    <Ionicons name="shield-outline" size={18} color="#059669" />
                  </View>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>Privacy Policy</Text>
                </View>
                <Ionicons name="open-outline" size={18} color={colors.textMuted} />
              </Pressable>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <Pressable style={styles.rowItem} onPress={() => openLegalUrl('/terms')}>
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: '#FEF3C7' }]}>
                    <Ionicons name="document-text-outline" size={18} color="#D97706" />
                  </View>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>Terms of Service</Text>
                </View>
                <Ionicons name="open-outline" size={18} color={colors.textMuted} />
              </Pressable>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <Pressable style={styles.rowItem} onPress={() => setDelModalVisible(true)}>
                <View style={styles.rowLeft}>
                  <View style={[styles.tileIcon, { backgroundColor: colors.dangerSoft }]}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </View>
                  <Text style={[styles.rowTitle, { color: colors.danger }]}>Delete Account</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.danger} />
              </Pressable>
            </View>
          </FadeSlideIn>

          <Button title="Sign Out" variant="secondary" onPress={handleLogout} />
          <Text style={[styles.versionText, { color: colors.textMuted }]}>UseWise v1.0.0</Text>
        </View>
      </ScrollView>

      <HowItWorksModal visible={guideOpen} onClose={() => setGuideOpen(false)} />
      <ThemePickerModal
        visible={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
        onModeChange={(mode) => {
          void updatePreferences({ theme: mode }).catch(() => undefined);
        }}
      />

      {/* Change Password Modal */}
      <Modal visible={pwModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Change Password</Text>
            {pwError ? (
              <Text style={[styles.modalError, { color: colors.danger }]}>{pwError}</Text>
            ) : null}
            <Input
              label="Current Password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              isPassword
            />
            <Input
              label="New Password (min 8 characters)"
              value={newPassword}
              onChangeText={setNewPassword}
              isPassword
            />
            <View style={styles.modalBtns}>
              <Button
                title="Cancel"
                variant="secondary"
                onPress={() => {
                  setPwModalVisible(false);
                  setPwError(null);
                }}
                style={{ flex: 1 }}
              />
              <Button
                title="Update"
                onPress={() => void handleChangePassword()}
                loading={pwLoading}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Modal */}
      <Modal visible={delModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.danger }]}>Delete Account</Text>
            <Text style={[styles.modalSub, { color: colors.textMuted }]}>
              This permanently removes your profile, all items, photos, and renewal history. This
              cannot be undone.
            </Text>
            {delError ? (
              <Text style={[styles.modalError, { color: colors.danger }]}>{delError}</Text>
            ) : null}
            <Input
              label="Confirm Your Password"
              value={delPassword}
              onChangeText={setDelPassword}
              isPassword
            />
            <View style={styles.modalBtns}>
              <Button
                title="Cancel"
                variant="secondary"
                onPress={() => {
                  setDelModalVisible(false);
                  setDelError(null);
                  setDelPassword('');
                }}
                style={{ flex: 1 }}
              />
              <Button
                title="Delete Forever"
                variant="danger"
                onPress={() => void handleDeleteAccount()}
                loading={delLoading}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 136
  },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden'
  },
  orb: {
    position: 'absolute',
    right: -30,
    top: -20
  },
  orbCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.1)'
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 18
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800'
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800'
  },
  profileEmail: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    marginTop: 2
  },
  body: {
    padding: 16
  },
  guideBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 20
  },
  guideIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  guideTitle: {
    fontSize: 15,
    fontWeight: '800'
  },
  guideSub: {
    fontSize: 12,
    marginTop: 1
  },
  sectionTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    marginBottom: 8,
    marginLeft: 4
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    marginBottom: 18
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8
  },
  previewCard: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  previewLeft: {
    flex: 1
  },
  previewKicker: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
    marginTop: 2
  },
  previewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  subCardLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 10
  },
  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6
  },
  themeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  customBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  customBtnText: {
    fontSize: 11.5,
    fontWeight: '800'
  },
  swatchScroll: {
    gap: 12,
    paddingRight: 8
  },
  swatchItemScroll: {
    alignItems: 'center',
    width: 52
  },
  swatchItem: {
    alignItems: 'center',
    flex: 1
  },
  swatchCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700'
  },
  rowSub: {
    fontSize: 12,
    marginTop: 1
  },
  valueBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 13,
    fontWeight: '800'
  },
  divider: {
    height: 1,
    marginVertical: 10
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 18,
    fontWeight: '600'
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
    marginBottom: 8
  },
  modalSub: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14
  },
  modalError: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8
  }
});
