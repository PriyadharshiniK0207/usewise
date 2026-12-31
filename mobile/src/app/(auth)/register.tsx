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
import { router } from 'expo-router';
import { RegisterHeroArt } from '../../components/AuthArt';
import { ServerUrlModal } from '../../components/ServerUrlModal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { FadeSlideIn, FloatingView } from '../../components/ui/Motion';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { ApiClientError } from '../../services/api';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { signUp } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; isNetwork: boolean } | null>(null);
  const [serverModalOpen, setServerModalOpen] = useState(false);

  const handleRegister = async () => {
    setError(null);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError({
        message: 'Please enter your name (at least 2 characters).',
        isNetwork: false
      });
      return;
    }
    if (!trimmedEmail.includes('@')) {
      setError({ message: 'Please enter a valid email address.', isNetwork: false });
      return;
    }
    if (password.length < 8) {
      setError({
        message: 'Password must be at least 8 characters long.',
        isNetwork: false
      });
      return;
    }
    if (password !== confirmPassword) {
      setError({ message: 'Passwords do not match.', isNetwork: false });
      return;
    }

    setSubmitting(true);
    try {
      await signUp(trimmedName, trimmedEmail, password);
      router.replace('/(tabs)');
    } catch (err) {
      const isNetwork =
        err instanceof ApiClientError &&
        (err.code === 'NETWORK_ERROR' || err.code === 'REQUEST_TIMEOUT');
      setError({
        message: err instanceof Error ? err.message : 'Unable to create your account right now.',
        isNetwork
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <LinearGradient
          colors={colors.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <FloatingView amplitude={5} duration={3000}>
            <RegisterHeroArt width={260} height={134} />
          </FloatingView>
          <Text style={styles.heading}>{t('joinTitle')}</Text>
          <Text style={styles.sub}>{t('joinSub')}</Text>

          <View style={styles.benefitRow}>
            <View style={styles.benefitPill}>
              <Text style={styles.benefitText}>12 Categories</Text>
            </View>
            <View style={styles.benefitPill}>
              <Text style={styles.benefitText}>Money Saved</Text>
            </View>
            <View style={styles.benefitPill}>
              <Text style={styles.benefitText}>Barcode Scan</Text>
            </View>
          </View>
        </LinearGradient>

        <FadeSlideIn delay={60} distance={22} style={styles.cardWrap}>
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
            {error ? (
              <View style={[styles.errorBanner, { backgroundColor: colors.dangerSoft }]}>
                <View style={styles.errorTopRow}>
                  <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
                  <Text style={[styles.errorText, { color: colors.danger }]}>{error.message}</Text>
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
                      onPress={() => void handleRegister()}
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
              label="Full Name"
              placeholder="Your name"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              maxLength={80}
            />
            <Input
              label={t('email')}
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Input
              label={t('password')}
              placeholder="At least 8 characters"
              value={password}
              onChangeText={setPassword}
              isPassword
            />
            <Input
              label="Confirm Password"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              isPassword
            />

            <Button
              title={t('createAccount')}
              onPress={() => void handleRegister()}
              loading={submitting}
              style={{ marginTop: 8 }}
            />

            <View style={styles.footerRow}>
              <Text style={{ color: colors.textMuted, fontSize: 14 }}>
                {t('alreadyHaveAccount')}{' '}
              </Text>
              <Pressable onPress={() => router.back()} hitSlop={8}>
                <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '800' }}>
                  {t('signIn')}
                </Text>
              </Pressable>
            </View>
          </View>
        </FadeSlideIn>
      </ScrollView>

      <ServerUrlModal
        visible={serverModalOpen}
        onClose={() => setServerModalOpen(false)}
        onSaved={() => setError(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingBottom: 36 },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 52,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    alignItems: 'center'
  },
  heading: { color: '#FFFFFF', fontSize: 23, fontWeight: '900', marginTop: 4, marginBottom: 4 },
  sub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 12
  },
  benefitRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  benefitPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  benefitText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  cardWrap: { paddingHorizontal: 18, marginTop: -34 },
  formCard: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 5
  },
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
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 }
});
