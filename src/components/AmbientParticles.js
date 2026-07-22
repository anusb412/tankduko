import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';

/**
 * Soft floating particles used for ambience (warm dust motes drifting
 * behind the Landing screen) or celebration bursts (confetti on a win).
 *
 * mode="drift"   — slow, gentle, loops forever, low opacity. Ambient ammon lighting.
 * mode="confetti" — quick upward/outward burst that fades out once, for win screens.
 */

function DriftMote({ width, height, color, size }) {
  const x = useRef(new Animated.Value(Math.random() * width)).current;
  const y = useRef(new Animated.Value(height + Math.random() * height * 0.5)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const duration = useRef(9000 + Math.random() * 9000).current;

  useEffect(() => {
    let active = true;
    const rise = () => {
      if (!active || width === 0 || height === 0) return;
      const startX = Math.random() * width;
      x.setValue(startX);
      y.setValue(height + 20);
      opacity.setValue(0);
      const driftX = startX + (Math.random() * 80 - 40);

      Animated.parallel([
        Animated.timing(y, {
          toValue: -40,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(x, {
          toValue: driftX,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.55, duration: duration * 0.2, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.55, duration: duration * 0.6, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: duration * 0.2, useNativeDriver: true }),
        ]),
      ]).start(({ finished }) => {
        if (finished) rise();
      });
    };
    rise();
    return () => {
      active = false;
      x.stopAnimation();
      y.stopAnimation();
      opacity.stopAnimation();
    };
  }, [width, height]);

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity,
          transform: [{ translateX: x }, { translateY: y }],
        },
      ]}
    />
  );
}

function ConfettiPiece({ width, height, color, size, delay }) {
  const y = useRef(new Animated.Value(height * 0.4)).current;
  const x = useRef(new Animated.Value(width / 2)).current;
  const rot = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const targetX = width / 2 + (Math.random() * width - width / 2) * 1.1;
    const targetY = height * 0.15 + Math.random() * height * 0.2;
    const spin = 180 + Math.random() * 540;
    const dur = 900 + Math.random() * 500;

    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.timing(x, { toValue: targetX, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(y, { toValue: targetY, duration: dur, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(rot, { toValue: spin, duration: dur, easing: Easing.linear, useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(dur * 0.5),
          Animated.timing(opacity, { toValue: 0, duration: dur * 0.5, useNativeDriver: true }),
        ]),
      ]),
    ]).start();
  }, []);

  const rotate = rot.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View
      style={[
        styles.confetti,
        {
          width: size,
          height: size * 0.4,
          backgroundColor: color,
          opacity,
          transform: [{ translateX: x }, { translateY: y }, { rotate }],
        },
      ]}
    />
  );
}

export default function AmbientParticles({
  mode = 'drift',
  count = 10,
  colors = ['#FDE68A', '#E8A04A', '#F3E3C3'],
  burstKey,
}) {
  const [dims, setDims] = useState({ width: 0, height: 0 });

  return (
    <View
      style={StyleSheet.absoluteFillObject}
      pointerEvents="none"
      onLayout={(e) => setDims({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
    >
      {dims.width > 0 && mode === 'drift' &&
        Array.from({ length: count }).map((_, i) => (
          <DriftMote
            key={i}
            width={dims.width}
            height={dims.height}
            size={3 + Math.random() * 5}
            color={colors[i % colors.length]}
          />
        ))}
      {dims.width > 0 && mode === 'confetti' &&
        Array.from({ length: count }).map((_, i) => (
          <ConfettiPiece
            key={`${burstKey}-${i}`}
            width={dims.width}
            height={dims.height}
            size={8 + Math.random() * 6}
            delay={Math.random() * 150}
            color={colors[i % colors.length]}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  confetti: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 2,
  },
});
