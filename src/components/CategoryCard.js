import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';

export default function CategoryCard({ title, subtitle, iconName, locked, selected, onPress, compact = false }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!locked, selected: !!selected }}
      style={({ pressed }) => [
        styles.container,
        compact && styles.containerCompact,
        locked && styles.locked,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      {selected ? <View style={styles.glow} pointerEvents="none" /> : null}

      <View style={styles.shadowBase} />
      <View style={styles.shadowSoft} />

      <LinearGradient
        colors={['#2b2418', '#1a140b']}
        start={[0, 0]}
        end={[0, 1]}
        style={[styles.surface, compact && styles.surfaceCompact]}
      >
        <View style={styles.gloss} pointerEvents="none" />

        <View style={styles.row}>
          <LinearGradient colors={['#FFF7D6', '#FFD27A']} style={[styles.iconChip, compact && styles.iconChipCompact]}>
            <MaterialCommunityIcons name={iconName} size={compact ? 16 : 20} color={theme.dark} />
            <View style={styles.iconHighlight} />
          </LinearGradient>

          <View style={styles.textWrap}>
            <Text numberOfLines={1} style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const SP = { s4: 4, s8: 8, s12: 12, s16: 16, s24: 24, s32: 32 };

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'visible',
    margin: SP.s8,
  },
  containerCompact: {
    margin: SP.s4,
  },
  shadowBase: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: 8,
    bottom: 8,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 0,
    elevation: 6,
  },
  shadowSoft: {
    position: 'absolute',
    left: 4,
    right: 4,
    top: 6,
    bottom: 6,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.28)',
    zIndex: 1,
    elevation: 4,
  },
  glow: {
    position: 'absolute',
    left: -8,
    right: -8,
    top: -8,
    bottom: -8,
    borderRadius: 22,
    backgroundColor: 'rgba(255,184,77,0.10)',
    zIndex: 3,
  },
  surface: {
    borderRadius: 16,
    padding: SP.s12,
    zIndex: 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    backgroundColor: '#1e180f',
  },
  surfaceCompact: {
    padding: SP.s8,
  },
  gloss: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    opacity: 0.9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SP.s12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 8,
  },
  iconChipCompact: {
    width: 36,
    height: 36,
    borderRadius: 10,
    marginRight: SP.s8,
  },
  iconHighlight: {
    position: 'absolute',
    top: 6,
    left: 10,
    right: 10,
    height: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    opacity: 0.6,
  },
  textWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: '#FFF8E7',
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    transform: [{ scale: 0.994 }],
  },
  locked: {
    opacity: 0.36,
  },
  selected: {
    // keep visual via glow element; bump z-index to show highlight
    zIndex: 4,
  },
});

