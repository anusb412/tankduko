import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import KitchenScene from '../components/KitchenScene';
import ChefHatIcon from '../components/ChefHatIcon';
import TopBar from '../components/TopBar';
import { theme, shade, TERRITORY_COLORS, SEAM_GROOVE, SEAM_GOLD } from '../theme';

export default function HowToPlayScreen({ onBack }) {
  return (
    <KitchenScene blur={6} intensity="medium">
      <TopBar title="How to Play" onBack={onBack} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerBanner}>
          <View style={styles.headerLine} />
          <Text style={styles.header}>Two simple rules</Text>
          <View style={styles.headerLine} />
        </View>

        <RuleCard number="1" title="Place one food per region.">
          <Text style={styles.ruleDesc}>
            Every row, column, and colored territory must have exactly ONE food item.
          </Text>
          <View style={styles.exampleRow}>
            <View style={styles.regionGroup}>
              <MiniTile color={TERRITORY_COLORS[0]} seamRight={false} hat />
              <MiniTile color={TERRITORY_COLORS[0]} seamRight={false} />
              <MiniTile color={TERRITORY_COLORS[0]} seamRight={false} last />
            </View>
            <Text style={styles.exampleCaption}>one territory · one hat</Text>
          </View>
        </RuleCard>

        <RuleCard number="2" title="Food cannot touch.">
          <Text style={styles.ruleDesc}>
            Food items cannot touch each other horizontally, vertically, or diagonally.
          </Text>
          <View style={styles.exampleRow}>
            <View style={styles.regionGroup}>
              <MiniTile color={TERRITORY_COLORS[2]} seamRight hat />
              <MiniTile color={TERRITORY_COLORS[3]} seamRight invalid />
              <MiniTile color={TERRITORY_COLORS[4]} invalid last />
            </View>
            <Text style={styles.exampleCaption}>neighbors can't both hold food</Text>
          </View>
        </RuleCard>

        <View style={styles.tipCard}>
          <View style={styles.tipBadge}>
            <MaterialCommunityIcons name="lightbulb-on" size={20} color="#2C1B0D" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>Pro tip</Text>
            <Text style={styles.ruleDesc}>
              Single tap a square to mark it with an ✕. Double tap to try a chef's hat placement — a bad hat costs a life.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KitchenScene>
  );
}

function RuleCard({ number, title, children }) {
  return (
    <View style={styles.card}>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,232,195,0.06)', 'rgba(255,232,195,0)']}
        style={styles.cardGloss}
      />
      <View style={styles.ruleHeader}>
        <View style={styles.numMedallion}>
          <LinearGradient
            colors={['#FFE7B0', '#D8A34E', '#8A5A24']}
            start={{ x: 0.25, y: 0.15 }}
            end={{ x: 0.9, y: 1 }}
            style={styles.numFace}
          >
            <Text style={styles.ruleNum}>{number}</Text>
          </LinearGradient>
        </View>
        <Text style={styles.ruleTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

/** Small stand-in board tile matching the real board's jewel-tone bevel and
    gold-inlay seams, so the rules visually preview what players will see. */
function MiniTile({ color, seamRight, hat, invalid, last }) {
  const light = shade(color, 0.16);
  const dark = shade(color, -0.15);
  return (
    <View style={[styles.miniTile, last && styles.miniTileLast]}>
      <LinearGradient
        colors={[light, color, dark]}
        locations={[0, 0.52, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.miniTop} />
      {seamRight && (
        <>
          <View pointerEvents="none" style={[styles.miniSeam, { backgroundColor: SEAM_GROOVE }]} />
          <View pointerEvents="none" style={[styles.miniSeamGold, { backgroundColor: SEAM_GOLD }]} />
        </>
      )}
      {hat && <ChefHatIcon color={theme.cream} size={24} />}
      {invalid && (
        <>
          <View pointerEvents="none" style={styles.miniInvalidWash} />
          <Text style={styles.xMark}>✕</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingBottom: 48 },
  headerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  headerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,220,170,0.25)',
  },
  header: {
    color: theme.cream,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(14,10,7,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  card: {
    backgroundColor: 'rgba(58, 39, 22, 0.55)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.2)',
    padding: 20,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  cardGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
  ruleHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 },
  numMedallion: {
    width: 34,
    height: 34,
    borderRadius: 17,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  numFace: {
    flex: 1,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  ruleNum: { color: '#2C1B0D', fontSize: 16, fontWeight: '900' },
  ruleTitle: { color: theme.cream, fontSize: 17, fontWeight: '800', flex: 1 },
  ruleDesc: { color: theme.creamMuted, fontSize: 14, lineHeight: 22, fontWeight: '500' },
  exampleRow: { alignItems: 'center', marginTop: 18, gap: 10 },
  regionGroup: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(139, 94, 46, 0.85)',
    overflow: 'hidden',
  },
  exampleCaption: {
    color: theme.creamMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  miniTile: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  miniTileLast: {},
  miniTop: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  miniSeam: {
    position: 'absolute', top: 0, bottom: 0, right: 0, width: 3.5,
  },
  miniSeamGold: {
    position: 'absolute', top: 0, bottom: 0, right: 1.1, width: 1.3,
  },
  miniInvalidWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(196, 58, 46, 0.5)',
  },
  xMark: { color: '#FFF', fontSize: 22, fontWeight: '900' },
  tipCard: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
    backgroundColor: 'rgba(232, 160, 74, 0.12)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(232, 160, 74, 0.35)',
    padding: 18,
  },
  tipBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTitle: {
    color: theme.copper,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
});
