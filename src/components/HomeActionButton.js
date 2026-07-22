import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

export function HomeActionButton({
  onPress,
  title,
  subtitle,
  icon,
  badge,
  active = false,
  compact = false,
  style,
  iconWrapStyle,
  children,
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.card,
        active && styles.active,
        pressed && styles.pressed,
        style,
      ]}
    >
      <LinearGradient
        colors={active ? ['#6E4A2A', '#4A3018'] : ['#5A3D22', '#3A2712']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.innerBorder} pointerEvents="none" />
      {icon ? <View style={[styles.iconWrap, iconWrapStyle]}>{icon}</View> : null}
      {(title || subtitle) ? (
        <View style={styles.textWrap}>
          {title ? <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text> : null}
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      ) : null}
      {badge ? <View style={styles.badge}>{badge}</View> : null}
      {children}
    </Pressable>
  );
}

export function HomeTabButton({ onPress, icon, label, active = false }) {
  return (
    <Pressable onPress={onPress} style={styles.tabButton} hitSlop={8}>
      <View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}>
        {icon}
      </View>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadow.medium,
  },
  card: {
    paddingVertical: theme.spacing.l,
    paddingHorizontal: theme.spacing.m,
    gap: theme.spacing.s,
  },
  compact: {
    paddingVertical: theme.spacing.m,
    paddingHorizontal: theme.spacing.s,
    gap: theme.spacing.s,
  },
  active: {
    shadowOpacity: 0.45,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  innerBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255,220,170,0.22)',
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  textWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  title: {
    color: theme.cream,
    fontSize: theme.fontSize.label,
    fontWeight: theme.fontWeight.bold,
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: theme.fontSize.caption,
  },
  subtitle: {
    color: theme.creamMuted,
    fontSize: theme.fontSize.caption,
    fontWeight: theme.fontWeight.semibold,
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    backgroundColor: '#E53935',
    borderWidth: 1.5,
    borderColor: '#2C1B0D',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  tabIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapActive: {
    backgroundColor: '#FBBF24',
  },
  tabLabel: {
    color: '#D9C9AE',
    fontSize: 9,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: '#FBBF24',
    fontWeight: '900',
  },
});
