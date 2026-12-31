import React, { ComponentProps } from 'react';
import { ActivityIndicator, Image, ImageSourcePropType, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { Button } from './Button';
import { FadeSlideIn, FloatingView } from './Motion';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export function LoadingView({ message = 'Loading...' }: { message?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <FloatingView amplitude={5} duration={2200}>
        <View style={[styles.loadingOrb, { backgroundColor: colors.primarySoft }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </FloatingView>
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
    </View>
  );
}

export function EmptyState({
  icon,
  image,
  title,
  message,
  actionLabel,
  onAction
}: {
  icon: IoniconName;
  image?: ImageSourcePropType;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <FadeSlideIn style={styles.stateBox}>
      <FloatingView amplitude={6} duration={2800}>
        {image ? (
          <Image source={image} style={styles.illustration} resizeMode="contain" />
        ) : (
          <View style={[styles.haloOuter, { backgroundColor: colors.primarySoft + '80' }]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={icon} size={32} color={colors.primary} />
            </View>
          </View>
        )}
      </FloatingView>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.description, { color: colors.textMuted }]}>{message}</Text>
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} style={styles.actionBtn} />
      ) : null}
    </FadeSlideIn>
  );
}

export function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <FadeSlideIn style={styles.stateBox}>
      <View style={[styles.haloOuter, { backgroundColor: colors.dangerSoft + '80' }]}>
        <View style={[styles.iconCircle, { backgroundColor: colors.dangerSoft }]}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
        </View>
      </View>
      <Text style={[styles.title, { color: colors.text }]}>Something went wrong</Text>
      <Text style={[styles.description, { color: colors.textMuted }]}>{message}</Text>
      {onRetry ? <Button title="Try Again" onPress={onRetry} style={styles.actionBtn} /> : null}
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24
  },
  loadingOrb: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  message: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '600'
  },
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20
  },
  illustration: {
    width: 170,
    height: 170,
    borderRadius: 24,
    marginBottom: 10
  },
  haloOuter: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  iconCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21
  },
  actionBtn: {
    marginTop: 18,
    minWidth: 180
  }
});
