import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import ChefHatIcon from '../components/ChefHatIcon';
import KitchenScene from '../components/KitchenScene';
import TopBar from '../components/TopBar';
import { TANK_SKINS, BATTLEFIELD_THEMES, RARITY_COLORS, rollCrate } from '../game/collection';
import { getProgress, loadProgress, updateProgress, subscribeProgress } from '../store/progress';
import { theme } from '../theme';

export default function HangarScreen({ onBack }) {
  const [prog, setProg] = useState(getProgress());
  useEffect(() => {
    loadProgress().then(setProg);
    return subscribeProgress(setProg);
  }, []);

  const openCrate = async () => {
    if ((prog.coins || 0) < 100) return;
    const drop = rollCrate(prog.unlockedSkins, Date.now());
    if (!drop) return;
    await updateProgress((c) => ({
      coins: c.coins - 100,
      unlockedSkins: [...c.unlockedSkins, drop.id],
      activeSkin: drop.id,
    }));
  };

  const setActiveSkin = (id) => updateProgress({ activeSkin: id });
  const setActiveTheme = (id) => updateProgress({ activeTheme: id });

  return (
    <KitchenScene blur={5} intensity="medium">
      <TopBar title="TANK HANGAR" onBack={onBack} right={() => (
        <View style={styles.coinsPill}>
          <Text style={styles.coinsTxt}>◈ {prog.coins}</Text>
        </View>
      )} />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Pressable onPress={openCrate} style={[styles.crate, prog.coins < 100 && { opacity: 0.5 }]}>
          <View>
            <Text style={styles.crateLbl}>OPEN SUPPLY CRATE</Text>
            <Text style={styles.crateSub}>Guaranteed new blueprint · 100 coins</Text>
          </View>
          <Text style={styles.crateIcon}>▣</Text>
        </Pressable>

        <Text style={styles.section}>Tank Blueprints</Text>
        <View style={styles.grid}>
          {TANK_SKINS.map((s) => {
            const unlocked = prog.unlockedSkins.includes(s.id);
            const active = prog.activeSkin === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => unlocked && setActiveSkin(s.id)}
                style={[
                  styles.card,
                  active && { borderColor: theme.accent, borderWidth: 2 },
                ]}
              >
                <ChefHatIcon color={unlocked ? s.hue : '#2a3860'} size={56} dim={!unlocked} />
                <Text style={[styles.cardName, !unlocked && { color: theme.textDim }]}>{s.name}</Text>
                <Text style={[styles.rarity, { color: RARITY_COLORS[s.rarity] }]}>{s.rarity.toUpperCase()}</Text>
                {!unlocked && <Text style={styles.locked}>◔ LOCKED</Text>}
                {active && <Text style={styles.equipped}>EQUIPPED</Text>}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Battlefield Themes</Text>
        <View style={styles.grid}>
          {BATTLEFIELD_THEMES.map((t) => {
            const unlocked = prog.unlockedThemes.includes(t.id);
            const active = prog.activeTheme === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => unlocked && setActiveTheme(t.id)}
                style={[
                  styles.card,
                  active && { borderColor: theme.accent, borderWidth: 2 },
                ]}
              >
                <View style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: t.tint }} />
                <Text style={[styles.cardName, !unlocked && { color: theme.textDim }]}>{t.name}</Text>
                {!unlocked && <Text style={styles.locked}>◔ LOCKED</Text>}
                {active && <Text style={styles.equipped}>EQUIPPED</Text>}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </KitchenScene>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg, paddingTop: 50 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 },
  back: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: theme.panel,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  backTxt: { color: theme.text, fontSize: 26, marginTop: -4 },
  title: { color: theme.text, fontWeight: '900', letterSpacing: 3, flex: 1, textAlign: 'center' },
  coinsPill: { backgroundColor: theme.panel, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  coinsTxt: { color: theme.accent, fontWeight: '800' },
  crate: {
    backgroundColor: theme.panel, borderRadius: 14, padding: 18,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: theme.accentDim,
  },
  crateLbl: { color: theme.accent, fontWeight: '900', letterSpacing: 2 },
  crateSub: { color: theme.textDim, marginTop: 4, fontSize: 12 },
  crateIcon: { color: theme.accent, fontSize: 36 },
  section: { color: theme.textDim, letterSpacing: 2, marginTop: 22, marginBottom: 10, fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    width: '31%', backgroundColor: theme.panel, padding: 12, borderRadius: 12,
    alignItems: 'center', borderWidth: 1, borderColor: theme.border, minHeight: 130,
  },
  cardName: { color: theme.text, fontWeight: '700', fontSize: 12, marginTop: 6, textAlign: 'center' },
  rarity: { fontSize: 10, fontWeight: '900', letterSpacing: 1, marginTop: 2 },
  locked: { color: theme.textDim, fontSize: 10, marginTop: 4, letterSpacing: 1 },
  equipped: { color: theme.accent, fontSize: 10, marginTop: 4, letterSpacing: 1, fontWeight: '900' },
});