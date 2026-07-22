import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

/**
 * Living kitchen backdrop: slow pan + vignette gradients so UI feels
 * nested in the room instead of pasted on a flat photo.
 */
export default function KitchenScene({
  children,
  blur = 5,
  intensity = 'medium', // soft | medium | heavy
  animate = true,
  style,
}) {
  const panAnim = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) return;
    const pan = Animated.loop(
      Animated.sequence([
        Animated.timing(panAnim, {
          toValue: 1,
          duration: 48000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(panAnim, {
          toValue: 0,
          duration: 48000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 5200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 5200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    pan.start();
    pulse.start();
    return () => {
      pan.stop();
      pulse.stop();
    };
  }, [animate, panAnim, breathe]);

  const bgScale = panAnim.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1.16] });
  const bgX = panAnim.interpolate({ inputRange: [0, 1], outputRange: [-14, 18] });
  const bgY = panAnim.interpolate({ inputRange: [0, 1], outputRange: [-8, 10] });
  const warmOpacity = breathe.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.55] });

  const veil =
    intensity === 'soft'
      ? ['rgba(14,10,7,0.28)', 'rgba(14,10,7,0.52)', 'rgba(14,10,7,0.78)']
      : intensity === 'heavy'
        ? ['rgba(14,10,7,0.45)', 'rgba(14,10,7,0.72)', 'rgba(14,10,7,0.92)']
        : ['rgba(14,10,7,0.35)', 'rgba(14,10,7,0.62)', 'rgba(14,10,7,0.86)'];

  return (
    <View style={[styles.root, style]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ scale: bgScale }, { translateX: bgX }, { translateY: bgY }],
          },
        ]}
      >
        <ImageBackground
          source={require('../assets/LandingPageAssets/backdrop.png')}
          style={StyleSheet.absoluteFill}
          blurRadius={blur}
        />
      </Animated.View>

      {/* Warm lamp wash — breathes so the room feels alive */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: warmOpacity }]} pointerEvents="none">
        <LinearGradient
          colors={['rgba(201,133,74,0.22)', 'transparent', 'rgba(61,155,110,0.08)']}
          start={{ x: 0.15, y: 0 }}
          end={{ x: 0.85, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Vertical readability veil — stronger at bottom where UI lives */}
      <LinearGradient
        colors={veil}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Edge vignette */}
      <LinearGradient
        colors={['rgba(14,10,7,0.55)', 'transparent', 'transparent', 'rgba(14,10,7,0.7)']}
        locations={[0, 0.18, 0.82, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.inkDeep,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
  },
});
