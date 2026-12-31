import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface HealthRingProps {
  safe: number;
  expiringSoon: number;
  expired: number;
  size?: number;
}

/**
 * Circular animated Expiry Health Score ring shown inside the Home hero banner.
 */
export function HealthRing({ safe, expiringSoon, expired, size = 96 }: HealthRingProps) {
  const total = safe + expiringSoon + expired;
  const score =
    total === 0 ? 100 : Math.round(((safe * 1 + expiringSoon * 0.5) / total) * 100);

  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: score / 100,
      duration: 950,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start();
  }, [progress, score]);

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0]
  });

  const ringColor =
    total === 0
      ? '#5EEAD4'
      : expired > 0
        ? '#FCA5A5'
        : expiringSoon > 0
          ? '#FCD34D'
          : '#6EE7B7';

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.percent}>{total === 0 ? 'NEW' : `${score}%`}</Text>
        <Text style={styles.caption}>{total === 0 ? 'READY' : 'HEALTH'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center'
  },
  percent: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3
  },
  caption: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1
  }
});
