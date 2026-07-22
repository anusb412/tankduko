import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';
import { INGREDIENTS } from '../game/food';

const TIER_LABEL = { 1: 'Fresh', 2: 'Pantry', 3: 'Gourmet' };

export default function PantryGrid({ inventory = {} }) {
  const items = Object.values(INGREDIENTS);
  const owned = items.filter((it) => (inventory[it.id] || 0) > 0);
  const empty = items.filter((it) => !(inventory[it.id] > 0));

  return (
    <View>
      {owned.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconWrap}>
            <MaterialCommunityIcons name="basket-outline" size={26} color="#8A5C33" />
          </View>
          <Text style={styles.emptyText}>
            No ingredients yet — solve boards to fill your pantry.
          </Text>
        </View>
      ) : null}

      <View style={styles.grid}>
        {[...owned, ...empty].map((it) => {
          const qty = inventory[it.id] || 0;
          const has = qty > 0;
          return (
            <View key={it.id} style={[styles.jar, !has && styles.jarEmpty]}>
              <Text style={[styles.emoji, !has && styles.emojiDim]}>{it.emoji}</Text>
              <Text numberOfLines={1} style={[styles.name, !has && styles.nameDim]}>{it.name}</Text>
              <View style={[styles.qtyPill, has && styles.qtyPillActive]}>
                <Text style={[styles.qtyText, has && styles.qtyTextActive]}>{qty}</Text>
              </View>
              <Text style={styles.tierText}>{TIER_LABEL[it.tier] || ''}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: theme.spacing.l,
    marginBottom: theme.spacing.m,
  },
  emptyIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(58,39,18,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.s,
  },
  emptyText: {
    color: '#6D4A26',
    fontSize: theme.fontSize.body,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: theme.spacing.l,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  jar: {
    width: '31%',
    aspectRatio: 0.92,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(58,39,18,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    paddingVertical: 8,
  },
  jarEmpty: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(58,39,18,0.08)',
  },
  emoji: {
    fontSize: 26,
    marginBottom: 4,
  },
  emojiDim: {
    opacity: 0.3,
  },
  name: {
    color: '#3A2712',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  nameDim: {
    color: 'rgba(58,39,18,0.45)',
  },
  qtyPill: {
    marginTop: 6,
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(58,39,18,0.1)',
    alignItems: 'center',
  },
  qtyPillActive: {
    backgroundColor: '#E8A04A',
  },
  qtyText: {
    color: 'rgba(58,39,18,0.5)',
    fontSize: 10,
    fontWeight: '900',
  },
  qtyTextActive: {
    color: '#3A2712',
  },
  tierText: {
    marginTop: 3,
    color: 'rgba(58,39,18,0.5)',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
