import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { ScalePressable } from './Motion';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style
}: ButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  if (variant === 'primary') {
    return (
      <ScalePressable
        onPress={onPress}
        disabled={isDisabled}
        scaleTo={0.96}
        style={[
          styles.shadowPrimary,
          { shadowColor: colors.primary, opacity: isDisabled ? 0.6 : 1 },
          style
        ]}
      >
        <LinearGradient
          colors={colors.accentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.button}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={[styles.label, { color: '#FFFFFF' }]}>{title}</Text>
          )}
        </LinearGradient>
      </ScalePressable>
    );
  }

  const backgroundColor =
    variant === 'danger'
      ? colors.danger
      : variant === 'secondary'
        ? colors.surfaceAlt
        : 'transparent';

  const textColor =
    variant === 'danger' ? '#FFFFFF' : variant === 'secondary' ? colors.text : colors.primary;

  return (
    <ScalePressable
      onPress={onPress}
      disabled={isDisabled}
      scaleTo={0.96}
      style={[{ opacity: isDisabled ? 0.55 : 1 }, style]}
    >
      <View
        style={[
          styles.button,
          {
            backgroundColor,
            borderColor: variant === 'outline' ? colors.primary : 'transparent',
            borderWidth: variant === 'outline' ? 1.5 : 0
          }
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          <Text style={[styles.label, { color: textColor }]}>{title}</Text>
        )}
      </View>
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  shadowPrimary: {
    borderRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 5
  },
  button: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2
  }
});
