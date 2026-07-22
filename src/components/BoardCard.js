import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';

export default function BoardCard({ boardLevel, rewards = [], selected, onPress }) {
  const locked = false;
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
      {selected ? <View style={styles.glow} pointerEvents="none" /> : null}
      <View style={styles.shadowBase} />
      <View style={styles.shadowSoft} />

      <LinearGradient colors={['#281f15', '#17120a']} style={styles.surface}>
        <View style={styles.header}>
          <View style={styles.badge}>
            <Text style={styles.badgeLabel}>BOARD</Text>
            <Text style={styles.badgeNumber}>{boardLevel}</Text>
          </View>
          <View style={styles.meta}>
            <Text style={styles.metaTitle}>Rewards</Text>
            <Text style={styles.metaSubtitle}>{rewards.length} ingredients</Text>
          </View>
        </View>

        <Text style={styles.desc}>Preview the board’s ingredient pool before entering.</Text>

        <View style={styles.rewardRow}>
          {rewards.map((id, i) => (
            <View key={`${boardLevel}-${i}`} style={styles.rewardPill}>
              <Text style={styles.rewardEmoji}>{(id && id.emoji) || '❓'}</Text>
              <Text style={styles.rewardLabel}>{(id && id.name) || id}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, selected && styles.footerTextActive]}>{selected ? 'Selected' : 'Tap to preview'}</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const SP = { s4: 4, s8: 8, s12: 12, s16: 16, s24: 24, s32: 32 };

const styles = StyleSheet.create({
  container: {
    marginBottom: SP.s16,
    borderRadius: 20,
    overflow: 'visible',
  },
  shadowBase: {
    position: 'absolute',
    left: 10,
    right: 10,
    top: 10,
    bottom: 10,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.42)',
    zIndex: 0,
  },
  shadowSoft: {
    position: 'absolute',
    left: 6,
    right: 6,
    top: 8,
    bottom: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.28)',
    zIndex: 1,
  },
  glow: {
    position: 'absolute',
    left: -8,
    right: -8,
    top: -8,
    bottom: -8,
    borderRadius: 26,
    backgroundColor: 'rgba(255,184,77,0.10)',
    zIndex: 3,
  },
  surface: {
    borderRadius: 16,
    padding: SP.s16,
    zIndex: 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SP.s12,
  },
  badge: {
    minWidth: 90,
    borderRadius: 12,
    backgroundColor: 'rgba(253,230,138,0.12)',
    paddingVertical: SP.s6,
    paddingHorizontal: SP.s12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLabel: {
    color: '#D9C9AE',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  badgeNumber: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '900',
  },
  meta: {
    alignItems: 'flex-end',
    maxWidth: '55%',
  },
  metaTitle: {
    color: '#F8F3E6',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 4,
  },
  metaSubtitle: {
    color: '#D9C9AE',
    fontSize: 11,
  },
  desc: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    marginBottom: SP.s12,
  },
  rewardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SP.s6,
  },
  rewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: SP.s10,
    paddingVertical: SP.s6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    marginHorizontal: SP.s6,
    marginBottom: SP.s8,
  },
  rewardEmoji: {
    fontSize: 16,
    marginRight: SP.s8,
  },
  rewardLabel: {
    color: '#FFF8E7',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    marginTop: SP.s12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: SP.s8,
  },
  footerText: {
    color: '#D9C9AE',
    fontSize: 11,
    textAlign: 'right',
  },
  footerTextActive: {
    color: '#FDE68A',
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.96,
  },
});
