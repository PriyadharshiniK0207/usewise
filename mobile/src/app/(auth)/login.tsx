import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LoginHeroArt } from '../../components/AuthArt';
import { ServerUrlModal } from '../../components/ServerUrlModal';
import { ThemePickerModal } from '../../components/ThemePickerModal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { FadeSlideIn, FloatingView, ScalePressable } from '../../components/ui/Motion';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { ApiClientError } from '../../services/api';

export default function LoginScreen() {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; isNetwork: boolean } | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const [serverModalOpen, setServerModalOpen] = useState(false);

  const handleLogin = async () => {
    setError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError({ message: 'Please enter a valid email address.', isNetwork: false });
      return;
    }
    if (!password) {
      setError({ message: 'Please enter your password.', isNetwork: false });
      return;
    }

    setSubmitting(true);
    try {
      await signIn(trimmedEmail, password);
      router.replace('/(tabs)');
    } catch (err) {
      const isNetwork =
        err instanceof ApiClientError &&
        (err.code === 'NETWORK_ERROR' || err.code === 'REQUEST_TIMEOUT');
      setError({
        message: err instanceof Error ? err.message : 'Unable to sign in right now.',
        isNetwork
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <LinearGradient
            colors={colors.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <FloatingView amplitude={9} duration={3800} style={styles.orbRight}>
              <View style={styles.orbLarge} />
            </FloatingView>
            <FloatingView amplitude={7} duration={3000} style={styles.orbLeft}>
              <View style={styles.orbSmall} />
            </FloatingView>

            <SafeAreaView edges={['top']} style={styles.brandBlock}>
              <View style={styles.topActions}>
                <ScalePressable
                  onPress={() => setLanguage(language === 'en' ? 'ta' : 'en')}
                  scaleTo={0.92}
                  style={styles.topPill}
                >
                  <Ionicons name="language-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.pillText}>{language === 'en' ? 'தமிழ்' : 'EN'}</Text>
                </ScalePressable>

                <ScalePressable
                  onPress={() => setThemeOpen(true)}
                  scaleTo={0.92}
                  style={styles.topPill}
                >
                  <Ionicons name="color-palette-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.pillText}>Theme</Text>
                </ScalePressable>
              </View>

              <FloatingView amplitude={5} duration={2900} style={{ marginVertical: 4 }}>
                <LoginHeroArt width={295} height={168} />
              </FloatingView>

              <Text style={styles.title}>UseWise</Text>
              <Text style={styles.subtitle}>
                Smart Expiry &amp; Renewal Tracker — Food, Medicine, Skincare, Bills &amp; More.
              </Text>
            </SafeAreaView>
          </LinearGradient>

          <FadeSlideIn delay={80} distance={26} style={styles.cardWrap}>
            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  shadowColor: colors.shadow
                }
              ]}
            >
              <Text style={[styles.cardHeading, { color: colors.text }]}>{t('welcomeBack')}</Text>
              <Text style={[styles.cardSub, { color: colors.textMuted }]}>{t('signInSub')}</Text>

              {error ? (
                <View style={[styles.errorBanner, { backgroundColor: colors.dangerSoft }]}>
                  <View style={styles.errorTopRow}>
                    <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
                    <Text style={[styles.errorText, { color: colors.danger }]}>
                      {error.message}
                    </Text>
                  </View>
                  {error.isNetwork ? (
                    <View style={styles.errorActions}>
                      <Pressable
                        onPress={() => setServerModalOpen(true)}
                        style={[styles.errorBtn, { backgroundColor: colors.danger }]}
                      >
                        <Text style={styles.errorBtnText}>Change Server URL</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => void handleLogin()}
                        style={[
                          styles.errorBtn,
                          {
                            backgroundColor: colors.surface,
                            borderWidth: 1,
                            borderColor: colors.danger + '40'
                          }
                        ]}
                      >
                        <Text style={[styles.errorBtnGhostText, { color: colors.danger }]}>
                          Retry
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              ) : null}

              <Input
                label={t('email')}
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
              />
              <Input
                label={t('password')}
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                isPassword
                autoComplete="password"
              />

              <View style={styles.forgotWrap}>
                <Link href="/(auth)/forgot-password" asChild>
                  <Pressable hitSlop={8}>
                    <Text style={[styles.linkText, { color: colors.primary }]}>
                      {t('forgotPassword')}
                    </Text>
                  </Pressable>
                </Link>
              </View>

              <Button title={t('signIn')} onPress={() => void handleLogin()} loading={submitting} />

              <View style={styles.footerRow}>
                <Text style={[styles.footerText, { color: colors.textMuted }]}>
                  {t('newToApp')}{' '}
                </Text>
                <Link href="/(auth)/register" asChild>
                  <Pressable hitSlop={8}>
                    <Text style={[styles.linkText, { color: colors.primary }]}>
                      {t('createAccount')}
                    </Text>
                  </Pressable>
                </Link>
              </View>

              <View style={[styles.trustBar, { borderTopColor: colors.border }]}>
                <Text style={[styles.trustItem, { color: colors.textMuted }]}>
                  🔒 Private
                </Text>
                <Text style={[styles.trustItem, { color: colors.textMuted }]}>
                  🔔 Offline Alerts
                </Text>
                <Text style={[styles.trustItem, { color: colors.textMuted }]}>
                  ✨ 0 Ads
                </Text>
              </View>
            </View>
          </FadeSlideIn>
        </ScrollView>
      </KeyboardAvoidingView>

      <ThemePickerModal visible={themeOpen} onClose={() => setThemeOpen(false)} />
      <ServerUrlModal
        visible={serverModalOpen}
        onClose={() => setServerModalOpen(false)}
        onSaved={() => setError(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 60,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden'
  },
  orbRight: { position: 'absolute', right: -40, top: -25 },
  orbLarge: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.09)'
  },
  orbLeft: { position: 'absolute', left: -30, bottom: 16 },
  orbSmall: {
    width: 115,
    height: 115,
    borderRadius: 58,
    backgroundColor: 'rgba(255,255,255,0.11)'
  },
  brandBlock: { alignItems: 'center' },
  topActions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2
  },
  topPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999
  },
  pillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  title: {
    color: '#FFFFFF',
    fontSize: 33,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 4
  },
  subtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 300
  },
  cardWrap: {
    paddingHorizontal: 18,
    marginTop: -38,
    paddingBottom: 34
  },
  formCard: {
    borderRadius: 28,
    borderWidth: 1,
    padding: 22,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 22,
    elevation: 7
  },
  cardHeading: { fontSize: 22, fontWeight: '800' },
  cardSub: { fontSize: 13.5, marginTop: 2, marginBottom: 18 },
  errorBanner: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 16
  },
  errorTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  errorText: { flex: 1, fontSize: 13, fontWeight: '600' },
  errorActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10
  },
  errorBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8
  },
  errorBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  errorBtnGhostText: { fontSize: 12, fontWeight: '700' },
  forgotWrap: { alignItems: 'flex-end', marginTop: -6, marginBottom: 20 },
  linkText: { fontSize: 14, fontWeight: '800' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { fontSize: 14 },
  trustBar: {
    borderTopWidth: 1,
    marginTop: 18,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  trustItem: { fontSize: 11.5, fontWeight: '700' }
});
