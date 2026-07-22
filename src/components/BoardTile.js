import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';

export default function BoardTile({ boardLevel, indexInStation = 0, rewards = [], locked, current, selected, onPress }) {
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: theme.motion.slow,
      delay: Math.min(indexInStation, 8) * 45,
      easing: Easing.out(Easing.back(1.2)),
      useNativeDriver: true,
    }).start();
  }, [boardLevel]);

  const translateY = enter.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return (
    <Animated.View style={{ opacity: enter, transform: [{ translateY }] }}>
      <Pressable
        onPress={locked ? undefined : onPress}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!locked, selected: !!selected }}
        style={({ pressed }) => [styles.wrap, pressed && !locked && styles.pressed]}
      >
        {selected ? <View style={styles.glow} pointerEvents="none" /> : null}
        <LinearGradient
          colors={locked ? ['#3A2E22', '#241B14'] : selected ? ['#8A5C33', '#5A3A1E'] : ['#5A3D22', '#3A2712']}
          style={[styles.card, selected && styles.cardSelected]}
        >
          <View style={styles.innerBorder} pointerEvents="none" />
          <Text style={styles.boardLabel}>BOARD</Text>
          <Text style={[styles.boardNumber, locked && styles.boardNumberLocked]}>{boardLevel}</Text>

          {locked ? (
            <View style={styles.lockOverlay}>
              <MaterialCommunityIcons name="lock" size={16} color={theme.parchmentDim} />
            </View>
          ) : (
            <View style={styles.rewardRow}>
              {rewards.slice(0, 3).map((r, i) => (
                <Text key={i} style={styles.rewardEmoji}>{(r && r.emoji) || '❓'}</Text>
              ))}
            </View>
          )}

          {current && !locked ? (
            <View style={styles.currentPip}>
              <Text style={styles.currentPipText}>NEXT</Text>
            </View>
          ) : null}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const SIZE = 78;

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    marginRight: 12,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  glow: {
    position: 'absolute',
    left: -6,
    right: -6,
    top: -6,
    bottom: -6,
    borderRadius: 20,
    backgroundColor: 'rgba(253,230,138,0.18)',
  },
  card: {
    width: SIZE,
    height: SIZE + 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  cardSelected: {
    borderColor: theme.gold,
    borderWidth: 1.5,
  },
  innerBorder: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  boardLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  boardNumber: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
  },
  boardNumberLocked: {
    color: 'rgba(255,255,255,0.35)',
  },
  lockOverlay: {
    marginTop: 6,
  },
  rewardRow: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 2,
  },
  rewardEmoji: {
    fontSize: 12,
  },
  currentPip: {
    position: 'absolute',
    top: -8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: theme.gold,
  },
  currentPipText: {
    color: theme.woodDark,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
});
