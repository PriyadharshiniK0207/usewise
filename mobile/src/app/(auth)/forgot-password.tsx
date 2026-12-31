import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { FadeSlideIn, FloatingView } from '../../components/ui/Motion';
import { useTheme } from '../../context/ThemeContext';
import { forgotPassword } from '../../services/auth.service';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setSuccessMessage(null);
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const msg = await forgotPassword(trimmed);
      setSuccessMessage(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email right now.');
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
          <FloatingView amplitude={6} duration={3000}>
            <View style={styles.iconGlass}>
              <Ionicons name="mail-unread-outline" size={30} color="#FFFFFF" />
            </View>
          </FloatingView>
          <Text style={styles.heading}>Forgot your password?</Text>
          <Text style={styles.sub}>
            We'll send a secure reset link straight to your inbox.
          </Text>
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
              <View style={[styles.banner, { backgroundColor: colors.dangerSoft }]}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
                <Text style={[styles.bannerText, { color: colors.danger }]}>{error}</Text>
              </View>
            ) : null}

            {successMessage ? (
              <View style={[styles.banner, { backgroundColor: colors.safeSoft }]}>
                <Ionicons name="checkmark-circle-outline" size={18} color={colors.safe} />
                <Text style={[styles.bannerText, { color: colors.safe }]}>{successMessage}</Text>
              </View>
            ) : null}

            <Input
              label="Account Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />

            <Button
              title="Send Reset Link"
              onPress={() => void handleSubmit()}
              loading={submitting}
            />

            <Button
              title="Back to Sign In"
              variant="secondary"
              onPress={() => router.back()}
              style={{ marginTop: 12 }}
            />
          </View>
        </FadeSlideIn>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingBottom: 36
  },
  hero: {
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 56,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: 'center'
  },
  iconGlass: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    marginBottom: 6
  },
  sub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20
  },
  cardWrap: {
    paddingHorizontal: 18,
    marginTop: -34
  },
  formCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 5
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18
  }
});
