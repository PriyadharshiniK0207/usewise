import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle
} from 'react-native';

/**
 * Smooth entrance animation: gently fades in and slides up.
 * Pass `delay` to create staggered card lists.
 */
export function FadeSlideIn({
  children,
  delay = 0,
  distance = 18,
  duration = 420,
  style
}: {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(distance);
    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: duration + 60,
        delay,
        easing: Easing.out(Easing.back(1.1)),
        useNativeDriver: true
      })
    ]);
    anim.start();
    return () => anim.stop();
  }, [delay, distance, duration, opacity, translateY]);

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * Springy press feedback for cards, buttons, and chips.
 * Automatically forwards layout properties (flex, width, margin, alignSelf)
 * to the outer Pressable so flex rows and grids never collapse on Android!
 */
interface ScalePressableProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  scaleTo?: number;
  containerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

const OUTER_LAYOUT_KEYS: Array<keyof ViewStyle> = [
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'width',
  'minWidth',
  'maxWidth',
  'height',
  'minHeight',
  'maxHeight',
  'alignSelf',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'position',
  'top',
  'bottom',
  'left',
  'right'
];

export function ScalePressable({
  children,
  scaleTo = 0.96,
  containerStyle,
  style,
  onPressIn,
  onPressOut,
  ...rest
}: ScalePressableProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const flatStyle = (StyleSheet.flatten(style) ?? {}) as ViewStyle;
  const extractedOuter: ViewStyle = {};
  const innerVisual: ViewStyle = {};

  for (const key of Object.keys(flatStyle) as Array<keyof ViewStyle>) {
    if (OUTER_LAYOUT_KEYS.includes(key)) {
      (extractedOuter as Record<string, unknown>)[key] = flatStyle[key];
    } else {
      (innerVisual as Record<string, unknown>)[key] = flatStyle[key];
    }
  }

  // Ensure inner Animated.View stretches to fill fixed width/flex container
  const fillInner: ViewStyle = {
    ...(extractedOuter.flex !== undefined || extractedOuter.width !== undefined
      ? { width: '100%' as const }
      : {}),
    ...(extractedOuter.height !== undefined ? { height: '100%' as const } : {})
  };

  const handlePressIn: PressableProps['onPressIn'] = (e) => {
    Animated.spring(scale, {
      toValue: scaleTo,
      friction: 6,
      tension: 180,
      useNativeDriver: true
    }).start();
    onPressIn?.(e);
  };

  const handlePressOut: PressableProps['onPressOut'] = (e) => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      tension: 150,
      useNativeDriver: true
    }).start();
    onPressOut?.(e);
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      android_ripple={{ color: 'rgba(13, 148, 136, 0.14)', borderless: false }}
      style={({ pressed }) => [
        extractedOuter,
        containerStyle,
        pressed ? { opacity: 0.93 } : null
      ]}
      {...rest}
    >
      <Animated.View style={[fillInner, innerVisual, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

/**
 * Gentle infinite vertical float animation (great for hero emblems & empty states).
 */
export function FloatingView({
  children,
  amplitude = 7,
  duration = 2600,
  style
}: {
  children: React.ReactNode;
  amplitude?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -amplitude,
          duration: duration / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        }),
        Animated.timing(translateY, {
          toValue: amplitude / 2,
          duration: duration / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [amplitude, duration, translateY]);

  return <Animated.View style={[{ transform: [{ translateY }] }, style]}>{children}</Animated.View>;
}

/**
 * Live pulsing dot indicator for urgent / expired / expiring soon status.
 */
export function PulseDot({ color, size = 8 }: { color: string; size?: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.9,
            duration: 950,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true
          })
        ]),
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 950,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(opacity, {
            toValue: 0.85,
            duration: 0,
            useNativeDriver: true
          })
        ])
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, scale]);

  return (
    <View
      style={{
        width: size * 1.8,
        height: size * 1.8,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          transform: [{ scale }],
          opacity
        }}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color
        }}
      />
    </View>
  );
}

/**
 * Animated number counter that smoothly counts up when stats load.
 */
export function AnimatedCounter({
  value,
  style,
  duration = 650
}: {
  value: number;
  style?: StyleProp<TextStyle>;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);
  const animVal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    animVal.setValue(0);
    const id = animVal.addListener(({ value: v }) => {
      setDisplay(Math.round(v));
    });
    Animated.timing(animVal, {
      toValue: value,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start();
    return () => {
      animVal.removeListener(id);
    };
  }, [animVal, duration, value]);

  return <Text style={style}>{display}</Text>;
}
