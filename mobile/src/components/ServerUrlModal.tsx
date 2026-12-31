import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import {
  DEFAULT_API_BASE_URL,
  getApiBaseUrlOverride,
  loadApiBaseUrlOverride,
  normalizeServerUrl,
  setApiBaseUrlOverride,
  testApiConnection
} from '../services/api';

interface ServerUrlModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved?: (nextUrl: string) => void;
}

export function ServerUrlModal({ visible, onClose, onSaved }: ServerUrlModalProps) {
  const { colors, isDark } = useTheme();
  const [urlInput, setUrlInput] = useState(DEFAULT_API_BASE_URL);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasOverride, setHasOverride] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!visible) return;
    setStatus(null);
    void loadApiBaseUrlOverride().then((active) => {
      setUrlInput(active);
      setHasOverride(Boolean(getApiBaseUrlOverride()));
    });
  }, [visible]);

  const handleTest = async () => {
    const normalized = normalizeServerUrl(urlInput);
    if (!normalized) {
      setStatus({ ok: false, message: 'Enter a valid server URL first.' });
      return;
    }
    setTesting(true);
    setStatus(null);
    const result = await testApiConnection(normalized);
    setStatus({ ok: result.ok, message: result.message });
    setTesting(false);
  };

  const handleSave = async () => {
    const normalized = normalizeServerUrl(urlInput);
    if (!normalized) {
      setStatus({ ok: false, message: 'Enter a valid server URL.' });
      return;
    }
    setSaving(true);
    const saved = await setApiBaseUrlOverride(normalized);
    setHasOverride(true);
    setSaving(false);
    onSaved?.(saved);
    onClose();
  };

  const handleReset = async () => {
    setSaving(true);
    const fallback = await setApiBaseUrlOverride(null);
    setUrlInput(fallback);
    setHasOverride(false);
    setStatus({ ok: true, message: `Reset to default: ${fallback}` });
    setSaving(false);
    onSaved?.(fallback);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              shadowColor: colors.shadow
            }
          ]}
        >
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="server-outline" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>API Server URL</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                Change this if your PC Wi-Fi / hotspot IP changed
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={[styles.closeBtn, { backgroundColor: colors.surfaceAlt }]}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>Backend Address</Text>
          <View
            style={[
              styles.inputWrap,
              {
                backgroundColor: isDark ? colors.surfaceAlt : '#F5F7F9',
                borderColor: colors.border
              }
            ]}
          >
            <Ionicons name="link-outline" size={18} color={colors.textMuted} />
            <TextInput
              value={urlInput}
              onChangeText={(text) => {
                setUrlInput(text);
                if (status) setStatus(null);
              }}
              placeholder="http://192.168.209.18:5000"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={[styles.input, { color: colors.text }]}
            />
          </View>

          <Text style={[styles.hint, { color: colors.textMuted }]}>
            Default auto URL: {DEFAULT_API_BASE_URL}
            {hasOverride ? ' (custom override active)' : ''}
          </Text>

          <View style={styles.presetRow}>
            <Pressable
              onPress={() => {
                setUrlInput('http://10.0.2.2:5000');
                setStatus(null);
              }}
              style={[
                styles.presetChip,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border }
              ]}
            >
              <Text style={[styles.presetText, { color: colors.textSecondary }]}>
                Emulator
              </Text>
            </Pressable>
            <Pressable
              onPress={() => void handleReset()}
              style={[
                styles.presetChip,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border }
              ]}
            >
              <Text style={[styles.presetText, { color: colors.textSecondary }]}>
                Auto Default
              </Text>
            </Pressable>
          </View>

          {status ? (
            <View
              style={[
                styles.statusBox,
                { backgroundColor: status.ok ? colors.safeSoft : colors.dangerSoft }
              ]}
            >
              <Ionicons
                name={status.ok ? 'checkmark-circle' : 'alert-circle'}
                size={18}
                color={status.ok ? colors.safe : colors.danger}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: status.ok ? colors.safe : colors.danger }
                ]}
              >
                {status.message}
              </Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <Pressable
              onPress={() => void handleTest()}
              disabled={testing || saving}
              style={[
                styles.secondaryBtn,
                { borderColor: colors.border, backgroundColor: colors.surfaceAlt }
              ]}
            >
              {testing ? (
                <ActivityIndicator size="small" color={colors.text} />
              ) : (
                <>
                  <Ionicons name="pulse-outline" size={16} color={colors.text} />
                  <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Test</Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={() => void handleSave()}
              disabled={saving || testing}
              style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Save &amp; Use</Text>
              )}
            </Pressable>
          </View>

          <View style={[styles.tipBox, { borderTopColor: colors.border }]}>
            <Ionicons name="information-circle-outline" size={15} color={colors.textMuted} />
            <Text style={[styles.tipText, { color: colors.textMuted }]}>
              Make sure your backend is running (`npm run dev` inside `server/`) and both
              phone &amp; PC are on the same Wi-Fi or mobile hotspot.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 15, 22, 0.56)',
    justifyContent: 'center',
    paddingHorizontal: 20
  },
  sheet: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 20,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 14
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: { fontSize: 17, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 1 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  label: { fontSize: 12.5, fontWeight: '700', marginBottom: 7 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50
  },
  input: { flex: 1, fontSize: 14, fontWeight: '600' },
  hint: { fontSize: 11.5, marginTop: 7 },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    marginBottom: 14
  },
  presetChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  presetText: { fontSize: 11.5, fontWeight: '700' },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 11,
    marginBottom: 14
  },
  statusText: { flex: 1, fontSize: 12.5, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 10 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '800' },
  primaryBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 14
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    borderTopWidth: 1,
    marginTop: 16,
    paddingTop: 12
  },
  tipText: { flex: 1, fontSize: 11.5, lineHeight: 16 }
});
