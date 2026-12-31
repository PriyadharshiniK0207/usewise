import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_LABELS } from '../constants/item';
import { useTheme } from '../context/ThemeContext';
import { ItemStatus } from '../types/api';
import { PulseDot } from './ui/Motion';

export function StatusBadge({ status }: { status: ItemStatus }) {
  const { colors } = useTheme();

  const palette =
    status === 'safe'
      ? { bg: colors.safeSoft, fg: colors.safe, pulse: false }
      : status === 'expiring_soon'
        ? { bg: colors.warningSoft, fg: colors.warning, pulse: true }
        : { bg: colors.dangerSoft, fg: colors.danger, pulse: true };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {palette.pulse ? (
        <PulseDot color={palette.fg} size={6} />
      ) : (
        <View style={[styles.dot, { backgroundColor: palette.fg }]} />
      )}
      <Text style={[styles.text, { color: palette.fg }]}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 2
  },
  text: {
    fontSize: 11,
    fontWeight: '800'
  }
});
