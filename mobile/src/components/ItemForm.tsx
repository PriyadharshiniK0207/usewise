import React, { useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import {
  CATEGORY_META_MAP,
  CATEGORY_OPTIONS,
  CURRENCY_OPTIONS,
  DATE_SHORTCUTS,
  formatReminderLabel,
  REMINDER_DAY_PRESETS,
  REPEAT_CYCLE_OPTIONS,
  SMART_TEMPLATES,
  SmartTemplate
} from '../constants/item';
import { useTheme } from '../context/ThemeContext';
import { ItemCategory, ItemInput, RepeatCycle } from '../types/api';
import {
  addDaysToDateString,
  dateToLocalDateString,
  formatDisplayDate,
  parseDateStringLocal
} from '../utils/dates';
import { CategoryArt } from './CategoryArt';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { FadeSlideIn, FloatingView, ScalePressable } from './ui/Motion';

interface ItemFormProps {
  initialValues?: Partial<ItemInput>;
  defaultReminderDays?: number[];
  scannerSummary?: string;
  submitLabel: string;
  submitting: boolean;
  isEdit?: boolean;
  onSubmit: (values: ItemInput) => Promise<void>;
}

export function ItemForm({
  initialValues,
  defaultReminderDays = [30, 7, 1, 0],
  scannerSummary,
  submitLabel,
  submitting,
  isEdit = false,
  onSubmit
}: ItemFormProps) {
  const { colors, isDark } = useTheme();

  const [name, setName] = useState(initialValues?.name ?? '');
  const [category, setCategory] = useState<ItemCategory>(initialValues?.category ?? 'Food');
  const [expiryDate, setExpiryDate] = useState<string>(() => {
    if (initialValues?.expiryDate) return initialValues.expiryDate;
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return dateToLocalDateString(d);
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState(initialValues?.notes ?? '');
  const [priceText, setPriceText] = useState(
    initialValues?.price !== undefined && initialValues?.price !== null
      ? String(initialValues.price)
      : ''
  );
  const [currency, setCurrency] = useState(initialValues?.currency ?? 'INR');
  const [repeatCycle, setRepeatCycle] = useState<RepeatCycle>(
    initialValues?.repeatCycle ?? 'none'
  );
  const [reminderDays, setReminderDays] = useState<number[]>(
    initialValues?.reminderDays ?? [...defaultReminderDays]
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    initialValues?.notificationsEnabled ?? true
  );
  const [photo, setPhoto] = useState<string | null>(initialValues?.photo ?? null);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedMeta = CATEGORY_META_MAP[category];

  const applyTemplate = (tpl: SmartTemplate) => {
    setActiveTemplateId(tpl.id);
    setName(tpl.name);
    setCategory(tpl.category);
    const d = new Date();
    d.setDate(d.getDate() + tpl.daysFromNow);
    setExpiryDate(dateToLocalDateString(d));
    setRepeatCycle(tpl.repeatCycle);
    setReminderDays([...tpl.reminderDays]);
    setNotificationsEnabled(true);
  };

  const applyDateShortcut = (daysFromToday: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    setExpiryDate(dateToLocalDateString(d));
  };

  const handleSelectCategory = (nextCat: ItemCategory) => {
    setCategory(nextCat);
    if (!isEdit && !activeTemplateId) {
      setRepeatCycle(CATEGORY_META_MAP[nextCat].suggestedCycle);
    }
  };

  const toggleReminderDay = (day: number) => {
    setReminderDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => b - a).slice(0, 6)
    );
  };

  const compressAndSetPhoto = async (uri: string) => {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 640 } }],
      { compress: 0.65, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );
    if (!manipulated.base64) {
      throw new Error('Could not process photo.');
    }
    const dataUri = `data:image/jpeg;base64,${manipulated.base64}`;
    if (dataUri.length > 495_000) {
      Alert.alert(
        'Photo too large',
        'Please pick a simpler or cropped image so it fits cleanly.'
      );
      return;
    }
    setPhoto(dataUri);
  };

  const handlePickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.7
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await compressAndSetPhoto(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Could not open photos', 'Please try again.');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Camera permission needed',
          'Enable camera access in Android Settings to take a photo.'
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.7
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await compressAndSetPhoto(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Could not open camera', 'Please try again.');
    }
  };

  const handleSubmit = async () => {
    setFormError(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('Please enter an item name.');
      return;
    }

    let parsedPrice: number | null = null;
    if (priceText.trim()) {
      const num = Number(priceText.trim());
      if (Number.isNaN(num) || num < 0) {
        setFormError('Please enter a valid price (0 or higher).');
        return;
      }
      parsedPrice = num;
    }

    try {
      await onSubmit({
        name: trimmedName,
        category,
        expiryDate,
        notes: notes.trim(),
        photo,
        price: parsedPrice,
        currency,
        repeatCycle,
        reminderDays,
        notificationsEnabled
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save item. Please try again.';
      setFormError(msg);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {!isEdit ? (
        <FadeSlideIn delay={0} style={styles.bannerWrap}>
          <LinearGradient
            colors={colors.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bannerGradient}
          >
            <FloatingView amplitude={5} duration={3000} style={styles.bannerOrb}>
              <CategoryArt category={category} size={58} rounded={18} />
            </FloatingView>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Add New {selectedMeta.label}</Text>
              <Text style={styles.bannerSub}>
                Scan barcode, tap a template, or fill manually
              </Text>
              <ScalePressable
                onPress={() => router.push('/scanner')}
                scaleTo={0.93}
                style={{
                  alignSelf: 'flex-start',
                  marginTop: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: 'rgba(255,255,255,0.24)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.38)',
                  paddingHorizontal: 11,
                  paddingVertical: 5,
                  borderRadius: 999
                }}
              >
                <Ionicons name="barcode-outline" size={15} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' }}>
                  Scan Barcode / EXP
                </Text>
              </ScalePressable>
            </View>
          </LinearGradient>
        </FadeSlideIn>
      ) : null}

      {!isEdit ? (
        <FadeSlideIn delay={35} style={{ marginBottom: 14 }}>
          <Text style={[styles.templateHeading, { color: colors.textMuted }]}>
            QUICK TEMPLATES (TAP TO AUTO-FILL)
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.templateRow}
          >
            {SMART_TEMPLATES.map((tpl) => {
              const active = activeTemplateId === tpl.id;
              const badgeText =
                tpl.daysFromNow >= 365
                  ? '1 yr'
                  : tpl.daysFromNow >= 30
                    ? `${Math.round(tpl.daysFromNow / 30)} mo`
                    : `${tpl.daysFromNow}d`;
              return (
                <ScalePressable
                  key={tpl.id}
                  onPress={() => applyTemplate(tpl)}
                  scaleTo={0.93}
                  style={[
                    styles.templateCard,
                    {
                      backgroundColor: active ? tpl.color + '1A' : colors.surface,
                      borderColor: active ? tpl.color : colors.border,
                      shadowColor: colors.shadow
                    }
                  ]}
                >
                  <View style={styles.templateTopRow}>
                    <CategoryArt category={tpl.category} size={40} rounded={13} />
                    <View
                      style={[
                        styles.tplDurationPill,
                        { backgroundColor: active ? tpl.color : colors.surfaceAlt }
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 9.5,
                          fontWeight: '800',
                          color: active ? '#FFFFFF' : colors.textSecondary
                        }}
                      >
                        {badgeText}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: '800',
                      color: active ? tpl.color : colors.text,
                      marginTop: 7
                    }}
                    numberOfLines={1}
                  >
                    {tpl.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      color: colors.textMuted,
                      marginTop: 1
                    }}
                    numberOfLines={1}
                  >
                    {tpl.repeatCycle === 'none' ? 'One-time' : tpl.repeatCycle}
                  </Text>
                </ScalePressable>
              );
            })}
          </ScrollView>
        </FadeSlideIn>
      ) : null}

      {scannerSummary ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            padding: 13,
            borderRadius: 14,
            backgroundColor: colors.safeSoft,
            borderWidth: 1,
            borderColor: colors.safe + '55',
            marginBottom: 14
          }}
        >
          <Ionicons name="checkmark-circle" size={22} color={colors.safe} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.safe, fontWeight: '800', fontSize: 13 }}>
              Filled from Scanner!
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 1 }}>
              {scannerSummary}
            </Text>
          </View>
        </View>
      ) : null}

      {formError ? (
        <View style={[styles.errorBanner, { backgroundColor: colors.dangerSoft }]}>
          <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
          <Text style={[styles.errorText, { color: colors.danger }]}>{formError}</Text>
        </View>
      ) : null}

      <FadeSlideIn
        delay={55}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Input
          label="Item Name *"
          placeholder={`e.g., ${selectedMeta.example}`}
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (activeTemplateId) setActiveTemplateId(null);
          }}
          maxLength={120}
        />

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Category *</Text>
        <View style={styles.catGrid}>
          {CATEGORY_OPTIONS.map((opt) => {
            const active = category === opt.value;
            return (
              <ScalePressable
                key={opt.value}
                onPress={() => handleSelectCategory(opt.value)}
                scaleTo={0.94}
                containerStyle={styles.catCell}
                style={[
                  styles.categoryTile,
                  {
                    backgroundColor: active
                      ? isDark
                        ? opt.softDark
                        : opt.softLight
                      : colors.background,
                    borderColor: active ? opt.color : colors.border
                  }
                ]}
              >
                <CategoryArt category={opt.value} size={40} rounded={13} />
                <Text
                  style={[
                    styles.catLabel,
                    { color: active ? opt.color : colors.textSecondary }
                  ]}
                  numberOfLines={1}
                >
                  {opt.label}
                </Text>
              </ScalePressable>
            );
          })}
        </View>
      </FadeSlideIn>

      <FadeSlideIn
        delay={100}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          Expiry / Renewal Date *
        </Text>
        <ScalePressable
          onPress={() => setShowDatePicker(true)}
          scaleTo={0.98}
          style={[
            styles.dateButton,
            { backgroundColor: colors.background, borderColor: colors.primary + '55' }
          ]}
        >
          <View style={[styles.dateIconWrap, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="calendar" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dateText, { color: colors.text }]}>
              {formatDisplayDate(expiryDate)}
            </Text>
            <Text style={[styles.dateSub, { color: colors.textMuted }]}>{expiryDate}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </ScalePressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.shortcutRow}
        >
          {DATE_SHORTCUTS.map((sc) => (
            <ScalePressable
              key={sc.label}
              onPress={() => applyDateShortcut(sc.days)}
              scaleTo={0.92}
              style={[
                styles.shortcutPill,
                { backgroundColor: colors.primarySoft, borderColor: colors.primary + '44' }
              ]}
            >
              <Text style={[styles.shortcutText, { color: colors.primary }]}>{sc.label}</Text>
            </ScalePressable>
          ))}
        </ScrollView>

        {showDatePicker ? (
          <DateTimePicker
            value={parseDateStringLocal(expiryDate)}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_event, selectedDate) => {
              setShowDatePicker(Platform.OS === 'ios');
              if (selectedDate) {
                setExpiryDate(dateToLocalDateString(selectedDate));
              }
            }}
          />
        ) : null}

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, marginTop: 6 }]}>
          Repeat Cycle
        </Text>
        <View style={styles.rowWrap}>
          {REPEAT_CYCLE_OPTIONS.map((opt) => {
            const active = repeatCycle === opt.value;
            return (
              <ScalePressable
                key={opt.value}
                onPress={() => setRepeatCycle(opt.value)}
                scaleTo={0.95}
                containerStyle={{ flex: 1 }}
                style={[
                  styles.segmentChip,
                  {
                    backgroundColor: active ? colors.primary : colors.background,
                    borderColor: active ? colors.primary : colors.border
                  }
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryText : colors.text }
                  ]}
                >
                  {opt.label}
                </Text>
                <Text
                  style={{
                    fontSize: 10.5,
                    marginTop: 2,
                    color: active ? colors.primaryText : colors.textMuted,
                    opacity: active ? 0.88 : 1
                  }}
                >
                  {opt.hint}
                </Text>
              </ScalePressable>
            );
          })}
        </View>
      </FadeSlideIn>

      <FadeSlideIn
        delay={145}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.priceRow}>
          <View style={{ flex: 1 }}>
            <Input
              label="Price (optional)"
              placeholder="0.00"
              value={priceText}
              onChangeText={setPriceText}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.currencyWrap}>
            <Text style={[styles.labelSmall, { color: colors.textSecondary }]}>Currency</Text>
            <View style={styles.currencyRow}>
              {CURRENCY_OPTIONS.slice(0, 2).map((code) => {
                const active = currency === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => setCurrency(code)}
                    style={[
                      styles.currencyBtn,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '800',
                        color: active ? colors.primaryText : colors.textSecondary
                      }}
                    >
                      {code}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <Input
          label="Notes (optional)"
          placeholder="Policy number, store name, dosage notes..."
          value={notes}
          onChangeText={setNotes}
          multiline
          maxLength={1000}
        />

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Photo (optional)</Text>
        {photo ? (
          <View style={styles.photoPreviewWrap}>
            <Image source={{ uri: photo }} style={styles.photoPreview} />
            <Pressable
              onPress={() => setPhoto(null)}
              style={[styles.removePhotoBtn, { backgroundColor: colors.danger }]}
            >
              <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
              <Text style={styles.removePhotoText}>Remove</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.photoButtonsRow}>
            <ScalePressable
              onPress={() => void handlePickFromGallery()}
              containerStyle={{ flex: 1 }}
              style={[
                styles.photoBtn,
                { backgroundColor: colors.background, borderColor: colors.border }
              ]}
            >
              <Ionicons name="images-outline" size={18} color={colors.primary} />
              <Text style={[styles.photoBtnText, { color: colors.text }]}>Choose Photo</Text>
            </ScalePressable>
            <ScalePressable
              onPress={() => void handleTakePhoto()}
              containerStyle={{ flex: 1 }}
              style={[
                styles.photoBtn,
                { backgroundColor: colors.background, borderColor: colors.border }
              ]}
            >
              <Ionicons name="camera-outline" size={18} color={colors.primary} />
              <Text style={[styles.photoBtnText, { color: colors.text }]}>Take Photo</Text>
            </ScalePressable>
          </View>
        )}
      </FadeSlideIn>

      <FadeSlideIn
        delay={185}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.switchRow}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={[styles.switchTitle, { color: colors.text }]}>Expiry Reminders</Text>
            <Text style={[styles.switchSubtitle, { color: colors.textMuted }]}>
              Private alerts scheduled locally on your phone
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        {notificationsEnabled ? (
          <>
            <View style={styles.chipGrid}>
              {REMINDER_DAY_PRESETS.map((day) => {
                const active = reminderDays.includes(day);
                return (
                  <ScalePressable
                    key={day}
                    onPress={() => toggleReminderDay(day)}
                    scaleTo={0.94}
                    style={[
                      styles.reminderChip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.background,
                        borderColor: active ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Ionicons
                      name={active ? 'notifications' : 'notifications-off-outline'}
                      size={13}
                      color={active ? colors.primary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.reminderChipText,
                        { color: active ? colors.primary : colors.textSecondary }
                      ]}
                    >
                      {formatReminderLabel(day)}
                    </Text>
                  </ScalePressable>
                );
              })}
            </View>

            {reminderDays.length > 0 ? (
              <View style={[styles.timelinePreview, { backgroundColor: colors.background }]}>
                <Text style={[styles.timelineTitle, { color: colors.textMuted }]}>
                  ALERT PREVIEW
                </Text>
                {[...reminderDays]
                  .sort((a, b) => b - a)
                  .slice(0, 4)
                  .map((day) => {
                    const alertDate = addDaysToDateString(expiryDate, -day);
                    return (
                      <View key={day} style={styles.timelineRow}>
                        <View style={[styles.timelineDot, { backgroundColor: colors.primary }]} />
                        <Text style={[styles.timelineText, { color: colors.textSecondary }]}>
                          {alertDate.toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}{' '}
                          — {formatReminderLabel(day)}
                        </Text>
                      </View>
                    );
                  })}
              </View>
            ) : null}
          </>
        ) : null}
      </FadeSlideIn>

      <Button
        title={submitLabel}
        onPress={() => void handleSubmit()}
        loading={submitting}
        style={styles.submitBtn}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 120
  },
  bannerWrap: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 14
  },
  bannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 18
  },
  bannerOrb: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  bannerIconBox: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800'
  },
  bannerSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12.5,
    marginTop: 2,
    lineHeight: 17
  },
  templateHeading: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    marginBottom: 8,
    marginLeft: 2
  },
  templateRow: {
    gap: 10,
    paddingRight: 10,
    paddingBottom: 2
  },
  templateCard: {
    width: 104,
    padding: 10,
    borderRadius: 18,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
  },
  templateTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between'
  },
  tplDurationPill: {
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 999
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600'
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10
  },
  catCell: {
    width: '23.5%'
  },
  categoryTile: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 6
  },
  catIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center'
  },
  catLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    textAlign: 'center'
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 10
  },
  dateIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center'
  },
  dateText: {
    fontSize: 16,
    fontWeight: '800'
  },
  dateSub: {
    fontSize: 12,
    marginTop: 1
  },
  shortcutRow: {
    gap: 8,
    marginBottom: 10
  },
  shortcutPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  shortcutText: {
    fontSize: 12,
    fontWeight: '800'
  },
  rowWrap: {
    flexDirection: 'row',
    gap: 8
  },
  segmentChip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1
  },
  chipText: {
    fontSize: 13,
    fontWeight: '800'
  },
  priceRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start'
  },
  currencyWrap: {
    width: 112
  },
  labelSmall: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 6
  },
  currencyBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  photoButtonsRow: {
    flexDirection: 'row',
    gap: 10
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1
  },
  photoBtnText: {
    fontSize: 14,
    fontWeight: '700'
  },
  photoPreviewWrap: {
    borderRadius: 14,
    overflow: 'hidden'
  },
  photoPreview: {
    width: '100%',
    height: 180,
    borderRadius: 14
  },
  removePhotoBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999
  },
  removePhotoText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  switchTitle: {
    fontSize: 16,
    fontWeight: '800'
  },
  switchSubtitle: {
    fontSize: 12,
    marginTop: 2
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12
  },
  reminderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1
  },
  reminderChipText: {
    fontSize: 12,
    fontWeight: '700'
  },
  timelinePreview: {
    borderRadius: 12,
    padding: 12,
    gap: 6
  },
  timelineTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 2
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  timelineDot: {
    width: 6,
    height: 6,
    borderRadius: 3
  },
  timelineText: {
    fontSize: 12,
    fontWeight: '600'
  },
  submitBtn: {
    marginTop: 4
  }
});
