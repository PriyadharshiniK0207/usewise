import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import {
  ACCENT_THEMES,
  CUSTOM_COLOR_SWATCHES,
  hslToHex
} from '../theme/colors';
import { ThemeOption } from '../types/api';
import { Button } from './ui/Button';
import { ScalePressable } from './ui/Motion';

const HUE_STOPS = Array.from({ length: 12 }, (_, i) => hslToHex(i * 30, 0.78, 0.44));

export function ThemePickerModal({
  visible,
  onClose,
  onModeChange
}: {
  visible: boolean;
  onClose: () => void;
  onModeChange?: (mode: ThemeOption) => void;
}) {
  const {
    colors,
    themePreference,
    setLocalThemeMode,
    accentTheme,
    customHex,
    setAccentTheme,
    setCustomColor
  } = useTheme();

  const [hexInput, setHexInput] = useState(customHex);
  const [hexError, setHexError] = useState<string | null>(null);

  const handleApplyHex = () => {
    const raw = hexInput.trim();
    const formatted = raw.startsWith('#') ? raw : `#${raw}`;
    if (!/^#[0-9a-fA-F]{6}$/.test(formatted)) {
      setHexError('Enter a 6-digit hex color like #7C3AED');
      return;
    }
    setHexError(null);
    void setCustomColor(formatted.toUpperCase());
  };

  const handlePickMode = (mode: ThemeOption) => {
    void setLocalThemeMode(mode);
    onModeChange?.(mode);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border }
          ]}
        >
          <View style={styles.handleBar} />
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>Customize Theme</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                Pick any color &amp; style you love
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceAlt }]}
              hitSlop={10}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>APPEARANCE MODE</Text>
            <View style={styles.modeRow}>
              {(
                [
                  { id: 'system', label: 'System', icon: 'phone-portrait-outline' },
                  { id: 'light', label: 'Light', icon: 'sunny-outline' },
                  { id: 'dark', label: 'Dark', icon: 'moon-outline' }
                ] as const
              ).map((m) => {
                const active = themePreference === m.id;
                return (
                  <ScalePressable
                    key={m.id}
                    containerStyle={{ flex: 1 }}
                    scaleTo={0.94}
                    onPress={() => handlePickMode(m.id)}
                    style={[
                      styles.modeBtn,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Ionicons
                      name={m.icon}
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
                      {m.label}
                    </Text>
                  </ScalePressable>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              12 CURATED THEMES
            </Text>
            <View style={styles.presetGrid}>
              {ACCENT_THEMES.map((preset) => {
                const active = accentTheme === preset.id;
                return (
                  <ScalePressable
                    key={preset.id}
                    containerStyle={styles.presetCell}
                    scaleTo={0.92}
                    onPress={() => void setAccentTheme(preset.id)}
                    style={[
                      styles.presetTile,
                      {
                        backgroundColor: colors.background,
                        borderColor: active ? preset.swatch : colors.border
                      }
                    ]}
                  >
                    <LinearGradient
                      colors={[preset.swatch, preset.swatchSecondary]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.presetDot}
                    >
                      {active ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
                    </LinearGradient>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: active ? '800' : '600',
                        color: active ? colors.text : colors.textSecondary
                      }}
                      numberOfLines={1}
                    >
                      {preset.name}
                    </Text>
                  </ScalePressable>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              QUICK RAINBOW PICKER
            </Text>
            <View style={styles.rainbowStrip}>
              {HUE_STOPS.map((hex) => {
                const active = accentTheme === 'custom' && customHex === hex;
                return (
                  <Pressable
                    key={hex}
                    onPress={() => {
                      setHexInput(hex);
                      setHexError(null);
                      void setCustomColor(hex);
                    }}
                    style={[
                      styles.hueTile,
                      {
                        backgroundColor: hex,
                        borderWidth: active ? 2.5 : 0,
                        borderColor: '#FFFFFF'
                      }
                    ]}
                  />
                );
              })}
            </View>

            <View style={styles.swatchGrid}>
              {CUSTOM_COLOR_SWATCHES.map((hex) => {
                const active = accentTheme === 'custom' && customHex === hex;
                return (
                  <Pressable
                    key={hex}
                    onPress={() => {
                      setHexInput(hex);
                      setHexError(null);
                      void setCustomColor(hex);
                    }}
                    style={[
                      styles.miniSwatch,
                      {
                        backgroundColor: hex,
                        borderColor: active ? colors.text : 'transparent',
                        borderWidth: active ? 2.5 : 0
                      }
                    ]}
                  >
                    {active ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              CUSTOM HEX COLOR (ANY COLOR!)
            </Text>
            <View style={styles.hexRow}>
              <View
                style={[
                  styles.hexPreview,
                  { backgroundColor: colors.primary, borderColor: colors.border }
                ]}
              />
              <TextInput
                value={hexInput}
                onChangeText={(t) => {
                  setHexInput(t);
                  if (hexError) setHexError(null);
                }}
                placeholder="#0D9488"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
                maxLength={7}
                style={[
                  styles.hexInput,
                  {
                    backgroundColor: colors.background,
                    borderColor: hexError ? colors.danger : colors.border,
                    color: colors.text
                  }
                ]}
              />
              <Button title="Apply" onPress={handleApplyHex} style={styles.applyBtn} />
            </View>
            {hexError ? (
              <Text style={[styles.hexError, { color: colors.danger }]}>{hexError}</Text>
            ) : null}
          </ScrollView>

          <Button title="Done" onPress={onClose} style={{ marginTop: 8 }} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 8, 12, 0.58)',
    justifyContent: 'flex-end'
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 22
  },
  handleBar: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(148,163,184,0.45)',
    alignSelf: 'center',
    marginBottom: 12
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  title: {
    fontSize: 21,
    fontWeight: '800'
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center'
  },
  sectionLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
    marginBottom: 8,
    marginTop: 12
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4
  },
  modeBtn: {
    flexDirection: 'row',
    gap: 6,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8
  },
  presetCell: {
    width: '23.5%'
  },
  presetTile: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 5
  },
  presetDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rainbowStrip: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    height: 34,
    marginBottom: 10
  },
  hueTile: {
    flex: 1,
    height: '100%'
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  miniSwatch: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  hexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  hexPreview: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1
  },
  hexInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '700'
  },
  applyBtn: {
    width: 92
  },
  hexError: {
    fontSize: 12,
    marginTop: 5,
    fontWeight: '600'
  }
});
