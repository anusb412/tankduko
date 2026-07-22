import React, { useEffect, useRef } from 'react';
import {
  ImageBackground, Image, StyleSheet, Pressable, View, Animated, Easing, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import AmbientParticles from '../components/AmbientParticles';
import { theme } from '../theme';

const backdropImage = require('../assets/LandingPageAssets/backdrop.png');
const logoImage = require('../assets/LandingPageAssets/logo.png');
const characterImage = require('../assets/LandingPageAssets/character.png');
const playButtonImage = require('../assets/LandingPageAssets/play.png');
const howToButtonImage = require('../assets/LandingPageAssets/howtoplay.png');
const settingsButtonImage = require('../assets/LandingPageAssets/settings.png');

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHARACTER_SIZE = SCREEN_WIDTH * 0.6;

// Real aspect ratios of the hand-painted sign art, so each button scales
// cleanly instead of being stretched or letterboxed.
const PLAY_RATIO = 732 / 155;
const HOWTO_RATIO = 601 / 132;
const SETTINGS_RATIO = 643 / 132;

function SignButton({ source, ratio, width, onPress, delay, enter, style }) {
  const scale = useRef(new Animated.Value(1)).current;
  const rise = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(rise, {
      toValue: 1,
      duration: theme.motion.slow,
      delay,
      easing: Easing.out(Easing.back(1.2)),
      useNativeDriver: true,
    }).start();
  }, [rise, delay]);

  const translateY = rise.interpolate({ inputRange: [0, 1], outputRange: [26, 0] });

  return (
    <Animated.View
      style={{
        opacity: rise,
        transform: [{ translateY }],
      }}
    >
      <Pressable
        onPress={() => {
          try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
          onPress && onPress();
        }}
        onPressIn={() => Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, friction: 6 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start()}
        hitSlop={8}
        style={style}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <Image
            source={source}
            resizeMode="contain"
            style={{ width, height: width / ratio }}
          />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export default function LandingScreen({ onPlay, onHowTo, onSettings }) {
  const bgPan = useRef(new Animated.Value(0)).current;
  const logoEnter = useRef(new Animated.Value(0)).current;
  const charEnter = useRef(new Animated.Value(0)).current;
  const charBob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bgPan, {
          toValue: 1,
          duration: theme.motion.ambientPan,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bgPan, {
          toValue: 0,
          duration: theme.motion.ambientPan,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.timing(logoEnter, {
      toValue: 1,
      duration: theme.motion.enter,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.timing(charEnter, {
      toValue: 1,
      duration: theme.motion.enter,
      delay: 180,
      easing: Easing.out(Easing.back(1.1)),
      useNativeDriver: true,
    }).start(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(charBob, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(charBob, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      ).start();
    });
  }, []);

  const bgScale = bgPan.interpolate({ inputRange: [0, 1], outputRange: [1.05, 1.12] });
  const bgX = bgPan.interpolate({ inputRange: [0, 1], outputRange: [-8, 10] });

  const logoTranslateY = logoEnter.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] });
  const charTranslateY = Animated.add(
    charEnter.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }),
    charBob.interpolate({ inputRange: [0, 1], outputRange: [0, -8] })
  );

  return (
    <View style={styles.root}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: bgScale }, { translateX: bgX }] }]}>
        <ImageBackground source={backdropImage} style={StyleSheet.absoluteFill} resizeMode="cover" />
      </Animated.View>

      {/* Warm lamp wash so the scene breathes instead of sitting flat */}
      <LinearGradient
        colors={['rgba(232,160,74,0.16)', 'transparent', 'rgba(14,10,7,0.55)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <AmbientParticles mode="drift" count={14} colors={[theme.gold, theme.copper, theme.parchmentDim]} />

      <View style={styles.safeArea}>
        <Animated.View
          style={[
            styles.logoWrapper,
            { opacity: logoEnter, transform: [{ translateY: logoTranslateY }] },
          ]}
        >
          <Image source={logoImage} style={styles.logo} resizeMode="contain" />
        </Animated.View>

        <Animated.View
          style={[
            styles.characterWrapper,
            {
              opacity: charEnter,
              transform: [
                { translateY: Animated.add(charTranslateY, -(CHARACTER_SIZE / 2)) },
              ],
            },
          ]}
          pointerEvents="none"
        >
          <Image source={characterImage} style={styles.character} resizeMode="contain" />
        </Animated.View>

        <View style={styles.buttonSection}>
          <SignButton
            source={playButtonImage}
            ratio={PLAY_RATIO}
            width={SCREEN_WIDTH * 0.78}
            onPress={onPlay}
            delay={260}
          />
          <SignButton
            source={howToButtonImage}
            ratio={HOWTO_RATIO}
            width={SCREEN_WIDTH * 0.58}
            onPress={onHowTo}
            delay={360}
            style={styles.secondaryButtonSpacing}
          />
          <SignButton
            source={settingsButtonImage}
            ratio={SETTINGS_RATIO}
            width={SCREEN_WIDTH * 0.58}
            onPress={onSettings}
            delay={440}
            style={styles.secondaryButtonSpacing}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.inkDeep,
    overflow: 'hidden',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: 0,
  },
  logo: {
    width: SCREEN_WIDTH * 2.24,
    height: SCREEN_WIDTH * 0.64,
    maxWidth: SCREEN_WIDTH * 0.95,
    marginTop: -18,
  },
  characterWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '46%',
    alignItems: 'center',
  },
  character: {
    width: CHARACTER_SIZE,
    height: CHARACTER_SIZE,
  },
  buttonSection: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 56,
    alignItems: 'center',
  },
  secondaryButtonSpacing: {
    marginTop: 6,
  },
});
