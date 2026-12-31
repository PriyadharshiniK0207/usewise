import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { Button } from './ui/Button';

const HERO_BANNER = require('../../assets/images/hero-banner.png');

const GUIDE_STEPS = [
  {
    icon: 'add-circle-outline' as const,
    color: '#0D9488',
    title: '1. Add Anything With a Date',
    description:
      'Save food, medicine, passport, bike/car insurance, phone warranty, Netflix, or mobile recharge with its expiry date (and optional photo or price).'
  },
  {
    icon: 'color-palette-outline' as const,
    color: '#D97706',
    title: '2. Automatic Color Status',
    description:
      'UseWise automatically sorts everything by urgency:\n• Green (Safe): more than 7 days left\n• Orange (Expiring Soon): 0–7 days left\n• Red (Expired): date already passed'
  },
  {
    icon: 'notifications-outline' as const,
    color: '#2563EB',
    title: '3. Smart Local Reminders',
    description:
      'Your phone notifies you 30, 7, 1 day before and on the expiry day at your chosen time — completely private and works even offline!'
  },
  {
    icon: 'refresh-circle-outline' as const,
    color: '#7C3AED',
    title: '4. One-Tap "Renewed" History',
    description:
      'Paid your recharge or insurance? Tap "Renewed" inside the item. Monthly/yearly items automatically jump to the next date and save your full history!'
  }
];

export function HowItWorksModal({
  visible,
  onClose,
  onStartAdding
}: {
  visible: boolean;
  onClose: () => void;
  onStartAdding?: () => void;
}) {
  const { colors } = useTheme();
  const [stepIndex, setStepIndex] = useState(0);

  const step = GUIDE_STEPS[stepIndex];
  const isLast = stepIndex === GUIDE_STEPS.length - 1;

  const handleClose = () => {
    setStepIndex(0);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <LinearGradient
            colors={colors.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.topBanner}
          >
            <Pressable onPress={handleClose} style={styles.closeBtn} hitSlop={10}>
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </Pressable>
            {stepIndex === 0 ? (
              <Image source={HERO_BANNER} style={styles.guideArt} resizeMode="cover" />
            ) : (
              <View style={styles.iconBubble}>
                <Ionicons name={step.icon} size={36} color="#FFFFFF" />
              </View>
            )}
            <Text style={styles.kicker}>HOW USEWISE WORKS</Text>
            <Text style={styles.stepTitle}>{step.title}</Text>
          </LinearGradient>

          <ScrollView contentContainerStyle={styles.body}>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {step.description}
            </Text>

            <View style={styles.dotsRow}>
              {GUIDE_STEPS.map((_, idx) => {
                const active = idx === stepIndex;
                return (
                  <Pressable
                    key={idx}
                    onPress={() => setStepIndex(idx)}
                    style={[
                      styles.dot,
                      {
                        width: active ? 24 : 8,
                        backgroundColor: active ? colors.primary : colors.border
                      }
                    ]}
                  />
                );
              })}
            </View>

            <View style={styles.btnRow}>
              {stepIndex > 0 ? (
                <Button
                  title="Back"
                  variant="secondary"
                  onPress={() => setStepIndex((i) => i - 1)}
                  style={{ flex: 1 }}
                />
              ) : null}
              <Button
                title={isLast ? (onStartAdding ? 'Add First Item' : 'Got It!') : 'Next Tip'}
                onPress={() => {
                  if (isLast) {
                    handleClose();
                    onStartAdding?.();
                  } else {
                    setStepIndex((i) => i + 1);
                  }
                }}
                style={{ flex: 1.4 }}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 12, 16, 0.65)',
    justifyContent: 'center',
    padding: 20
  },
  sheet: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1
  },
  topBanner: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: 'center'
  },
  closeBtn: {
    position: 'absolute',
    right: 14,
    top: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  guideArt: {
    width: '100%',
    height: 118,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)'
  },
  iconBubble: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14
  },
  kicker: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4
  },
  stepTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center'
  },
  body: {
    padding: 22
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: 22
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20
  },
  dot: {
    height: 8,
    borderRadius: 4
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10
  }
});
