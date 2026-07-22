import React, { useEffect, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import KitchenScene from '../components/KitchenScene';
import {
  RECIPES,
  INGREDIENTS,
  STATIONS,
  canCraft,
  recipeProgress,
  chefXpForNextLevel,
  isRecipeUnlocked,
  getRecipesForStation,
} from '../game/food';
import { getProgress, loadProgress, subscribeProgress, craftRecipe } from '../store/progress';
import { theme } from '../theme';
import TopBar from '../components/TopBar';

export default function RecipeScreen({ onBack }) {
  const [prog, setProg] = useState(getProgress());
  const [crafting, setCrafting] = useState(null);

  useEffect(() => {
    loadProgress().then(setProg);
    return subscribeProgress(setProg);
  }, []);

  const inventory = prog.inventory || {};
  const chefLevel = prog.chefLevel || 1;
  const maxBoard = prog.maxBoardLevel || 1;
  const completed = prog.completedRecipes || [];
  const xpNeeded = chefXpForNextLevel(chefLevel);
  const xpPct = Math.min(100, ((prog.chefXp || 0) / xpNeeded) * 100);

  const handleCraft = async (recipe) => {
    if (!canCraft(recipe, inventory)) return;
    setCrafting(recipe.id);
    const result = await craftRecipe(recipe.id);
    setCrafting(null);
    if (result.success) {
      const leveled = result.newChefLevel > chefLevel;
      Alert.alert(
        'Plated!',
        leveled
          ? `${recipe.name} is on the pass.\nChef Level → ${result.newChefLevel}`
          : `${recipe.name} mastered · +${recipe.xpReward} XP`,
        [{ text: 'Beautiful', style: 'default' }]
      );
    }
  };

  const unlockedStations = STATIONS.filter((s) => maxBoard >= s.minBoard);

  return (
    <KitchenScene blur={5} intensity="medium">
      <TopBar title="Passbook" subtitle={`${completed.length} / ${RECIPES.length} mastered`} onBack={onBack} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.rankCard}>
          <LinearGradient colors={['rgba(61,155,110,0.25)', 'rgba(22,15,10,0.5)']} style={styles.rankInner}>
            <Text style={styles.rankLabel}>Chef rank</Text>
            <Text style={styles.rankLevel}>{chefLevel}</Text>
            <View style={styles.xpTrack}>
              <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
            </View>
            <Text style={styles.xpHint}>{prog.chefXp || 0} / {xpNeeded} XP</Text>
          </LinearGradient>
        </View>

        {unlockedStations.map((station) => {
          const dishes = getRecipesForStation(station.id);
          if (!dishes.length) return null;
          return (
            <View key={station.id} style={styles.stationBlock}>
              <View style={styles.stationHead}>
                <Text style={styles.stationEmoji}>{station.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stationName}>{station.name}</Text>
                  <Text style={styles.stationMeta}>Boards {station.minBoard}–{station.maxBoard === 999 ? '∞' : station.maxBoard}</Text>
                </View>
              </View>

              {dishes.map((recipe) => {
                const unlocked = isRecipeUnlocked(recipe, maxBoard, chefLevel);
                const done = completed.includes(recipe.id);
                const ready = unlocked && !done && canCraft(recipe, inventory);
                const pct = Math.round(recipeProgress(recipe, inventory) * 100);

                if (!unlocked) {
                  return (
                    <View key={recipe.id} style={styles.lockedCard}>
                      <Text style={styles.lockedTxt}>🔒 {recipe.name} · reach board {recipe.unlockBoard}</Text>
                    </View>
                  );
                }

                return (
                  <View key={recipe.id} style={[styles.dishCard, done && styles.dishDone, ready && styles.dishReady]}>
                    <View style={styles.dishTop}>
                      <Text style={styles.dishEmoji}>{recipe.emoji}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.dishName}>{recipe.name}</Text>
                        <Text style={styles.dishDesc} numberOfLines={2}>{recipe.description}</Text>
                      </View>
                      {done && <Text style={styles.doneMark}>✓</Text>}
                    </View>

                    {!done && (
                      <>
                        <View style={styles.needRow}>
                          {Object.entries(recipe.ingredients).map(([id, qty]) => {
                            const ing = INGREDIENTS[id];
                            const have = inventory[id] || 0;
                            const ok = have >= qty;
                            return (
                              <View key={id} style={[styles.needChip, ok && styles.needChipOk]}>
                                <Text style={styles.needTxt}>
                                  {ing?.emoji} {have}/{qty}
                                </Text>
                              </View>
                            );
                          })}
                        </View>
                        <View style={styles.progressTrack}>
                          <View style={[styles.progressFill, { width: `${pct}%` }, ready && { backgroundColor: theme.accentBright }]} />
                        </View>
                        <Pressable
                          onPress={() => handleCraft(recipe)}
                          disabled={!ready || crafting === recipe.id}
                          style={[styles.craftBtn, ready ? styles.craftReady : styles.craftWait]}
                        >
                          <Text style={[styles.craftTxt, !ready && { color: theme.creamDim }]}>
                            {crafting === recipe.id
                              ? '…'
                              : ready
                                ? `Plate · +${recipe.xpReward} XP`
                                : `${pct}% gathered`}
                          </Text>
                        </Pressable>
                      </>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}

        {STATIONS.filter((s) => maxBoard < s.minBoard).slice(0, 2).map((station) => (
          <View key={station.id} style={styles.futureStation}>
            <Text style={styles.futureTxt}>
              {station.emoji} {station.name} unlocks at board {station.minBoard}
            </Text>
          </View>
        ))}
      </ScrollView>
    </KitchenScene>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: { color: theme.cream, fontSize: 28, marginTop: -3 },
  title: { color: theme.cream, fontWeight: '800', fontSize: 18 },
  sub: { color: theme.creamMuted, fontSize: 12, marginTop: 2, fontWeight: '600' },

  content: { padding: 16, paddingBottom: 56 },

  rankCard: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(91,196,138,0.35)',
    marginBottom: 22,
  },
  rankInner: { padding: 18, alignItems: 'center' },
  rankLabel: { color: theme.accentBright, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase' },
  rankLevel: { color: theme.cream, fontSize: 40, fontWeight: '800', marginVertical: 4 },
  xpTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(14,10,7,0.4)',
    overflow: 'hidden',
    marginTop: 6,
  },
  xpFill: { height: '100%', backgroundColor: theme.accentBright, borderRadius: 3 },
  xpHint: { color: theme.creamMuted, fontSize: 12, fontWeight: '600', marginTop: 8 },

  stationBlock: { marginBottom: 22 },
  stationHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  stationEmoji: { fontSize: 26 },
  stationName: { color: theme.cream, fontSize: 16, fontWeight: '800' },
  stationMeta: { color: theme.creamDim, fontSize: 12, fontWeight: '600', marginTop: 2 },

  lockedCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(14,10,7,0.35)',
    borderWidth: 1,
    borderColor: theme.glassEdge,
    marginBottom: 8,
  },
  lockedTxt: { color: theme.creamDim, fontWeight: '600', fontSize: 13 },

  dishCard: {
    backgroundColor: theme.glass,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    padding: 16,
    marginBottom: 10,
  },
  dishDone: { borderColor: 'rgba(91,196,138,0.4)', backgroundColor: 'rgba(61,155,110,0.12)' },
  dishReady: { borderColor: 'rgba(91,196,138,0.55)' },
  dishTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  dishEmoji: { fontSize: 30 },
  dishName: { color: theme.cream, fontWeight: '800', fontSize: 16 },
  dishDesc: { color: theme.creamMuted, fontSize: 13, marginTop: 4, lineHeight: 18, fontWeight: '500' },
  doneMark: { color: theme.accentBright, fontSize: 20, fontWeight: '900' },

  needRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  needChip: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(14,10,7,0.4)',
    borderWidth: 1,
    borderColor: theme.glassEdge,
  },
  needChipOk: {
    backgroundColor: theme.successSoft,
    borderColor: 'rgba(91,196,138,0.4)',
  },
  needTxt: { color: theme.cream, fontSize: 12, fontWeight: '700' },

  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,248,240,0.12)',
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: { height: '100%', backgroundColor: theme.copper, borderRadius: 2 },

  craftBtn: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  craftReady: { backgroundColor: theme.accent },
  craftWait: {
    backgroundColor: 'rgba(14,10,7,0.35)',
    borderWidth: 1,
    borderColor: theme.glassEdge,
  },
  craftTxt: { color: '#FFF', fontWeight: '800', fontSize: 14 },

  futureStation: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.glassEdge,
    backgroundColor: 'rgba(14,10,7,0.3)',
    marginBottom: 8,
  },
  futureTxt: { color: theme.creamDim, fontWeight: '600', fontSize: 13, textAlign: 'center' },
});
