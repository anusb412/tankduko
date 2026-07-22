import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Easing, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import KitchenScene from '../components/KitchenScene';
import LevelPathMap from '../components/LevelPathMap';
import BoardTile from '../components/BoardTile';
import BottomNavBar from '../components/BottomNavBar';
import HomeModal from '../components/HomeModal';
import PantryGrid from '../components/PantryGrid';
import ChallengeList from '../components/ChallengeList';
import { getProgress, loadProgress, subscribeProgress } from '../store/progress';
import {
  STATIONS, RECIPES, INGREDIENTS, chefXpForNextLevel, getBoardRewards, pantryCount, getKitchenForLevel,
} from '../game/food';
import { getChallengeStatuses, getClaimableCount, CHALLENGES } from '../game/challenges';
import { theme } from '../theme';

const noop = () => {};
const BOARD_WINDOW = 8;

export default function HomeScreen({ onPlay, onRecipes, onBack }) {
  const [prog, setProg] = useState(getProgress());
  const [modalKey, setModalKey] = useState(null); // 'pantry' | 'challenges' | null
  const [selectedStationId, setSelectedStationId] = useState(
    () => getKitchenForLevel(getProgress().currentBoardLevel || 1).id
  );
  const [selectedBoardLevel, setSelectedBoardLevel] = useState(
    () => getProgress().currentBoardLevel || 1
  );
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadProgress().then(setProg);
    return subscribeProgress(setProg);
  }, []);

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter]);

  const chefXp = prog.chefXp || 0;
  const chefLevel = prog.chefLevel || 1;
  const xpNeeded = chefXpForNextLevel(chefLevel);
  const xpPct = Math.min(100, (chefXp / xpNeeded) * 100);
  const currentBoard = prog.currentBoardLevel || 1;
  const maxBoard = prog.maxBoardLevel || 1;

  const selectedStation = STATIONS.find((s) => s.id === selectedStationId) || STATIONS[0];
  const boardOptions = Array.from(
    { length: Math.min(selectedStation.maxBoard - selectedStation.minBoard + 1, BOARD_WINDOW) },
    (_, i) => selectedStation.minBoard + i
  );
  const boardOverflow =
    selectedStation.maxBoard - selectedStation.minBoard + 1 > boardOptions.length;

  const completedRecipes = prog.completedRecipes || [];
  const pantry = pantryCount(prog.inventory);
  const challengeStatuses = getChallengeStatuses(prog);
  const claimableCount = getClaimableCount(prog);
  const challengesDone = challengeStatuses.filter((c) => c.claimed).length;

  const selectStation = (id) => {
    setSelectedStationId(id);
    const station = STATIONS.find((s) => s.id === id);
    const withinRange = station && currentBoard >= station.minBoard && currentBoard <= station.maxBoard;
    setSelectedBoardLevel(withinRange ? currentBoard : station.minBoard);
  };

  const canPlay = !!selectedBoardLevel && selectedBoardLevel <= maxBoard;

  return (
    <KitchenScene blur={5} intensity="soft">
      <Animated.View style={[styles.root, { opacity: enter }]}>
        <HomeModal
          visible={modalKey === 'pantry'}
          title="Pantry"
          subtitle={`${pantry} ingredients in stock`}
          onClose={() => setModalKey(null)}
        >
          <PantryGrid inventory={prog.inventory} />
        </HomeModal>

        <HomeModal
          visible={modalKey === 'challenges'}
          title="Challenges"
          subtitle={`${challengesDone}/${CHALLENGES.length} completed`}
          onClose={() => setModalKey(null)}
        >
          <ChallengeList statuses={challengeStatuses} onClaimed={() => loadProgress()} />
        </HomeModal>

        {/* Top bar: back + XP */}
        <View style={styles.topBar}>
          <Pressable
            onPress={onBack || noop}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Back to landing"
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
          >
            <Ionicons name="arrow-back" size={20} color={theme.parchment} />
          </Pressable>

          <LinearGradient colors={['#5A3D22', '#33220F']} style={styles.xpPill}>
            <View style={styles.xpPillInnerBorder} pointerEvents="none" />
            <LinearGradient colors={['#FFE7A8', '#E8A04A']} style={styles.xpBadgeCircle}>
              <MaterialCommunityIcons name="chef-hat" size={16} color="#3A2712" />
              <Text style={styles.xpLevel}>{chefLevel}</Text>
            </LinearGradient>
            <View style={styles.xpInfo}>
              <View style={styles.xpTitleRow}>
                <Text style={styles.xpLabel}>CHEF RANK</Text>
                <Text style={styles.xpValue}>{chefXp}/{xpNeeded}</Text>
              </View>
              <View style={styles.xpTrack}>
                <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
              </View>
            </View>
          </LinearGradient>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Level sections */}
          <LevelPathMap
            stations={STATIONS}
            maxBoard={maxBoard}
            selectedStationId={selectedStationId}
            onSelect={selectStation}
          />

          {/* Boards within the selected section */}
          <View style={styles.boardCard}>
            <View style={styles.boardCardHeader}>
              <View>
                <Text style={styles.boardCardTitle}>{selectedStation.name}</Text>
                <Text style={styles.boardCardSubtitle}>
                  Boards {selectedStation.minBoard}-{selectedStation.maxBoard === 999 ? '∞' : selectedStation.maxBoard}
                </Text>
              </View>
              <View style={styles.boardCardIcon}>
                <Text style={styles.boardCardEmoji}>{selectedStation.emoji}</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.boardStrip}
            >
              {boardOptions.map((boardLevel, idx) => {
                const rewards = getBoardRewards(boardLevel, boardLevel).map((id) => ({
                  emoji: (INGREDIENTS[id] && INGREDIENTS[id].emoji) || '❓',
                }));
                return (
                  <BoardTile
                    key={boardLevel}
                    boardLevel={boardLevel}
                    indexInStation={idx}
                    rewards={rewards}
                    locked={boardLevel > maxBoard}
                    current={boardLevel === currentBoard}
                    selected={selectedBoardLevel === boardLevel}
                    onPress={() => setSelectedBoardLevel(boardLevel)}
                  />
                );
              })}
            </ScrollView>
            {boardOverflow ? (
              <Text style={styles.overflowText}>More boards unlock as you progress.</Text>
            ) : null}

            <Pressable
              onPress={canPlay ? () => (onPlay || noop)(selectedBoardLevel) : undefined}
              disabled={!canPlay}
              style={({ pressed }) => [styles.playButton, pressed && canPlay && styles.playButtonPressed]}
            >
              <LinearGradient
                colors={canPlay ? theme.button.primary.colors : ['#BDAA7A', '#9E8A5C']}
                start={[0, 0]}
                end={[0, 1]}
                style={styles.playButtonGradient}
              >
                <MaterialCommunityIcons
                  name="play"
                  size={18}
                  color={canPlay ? theme.button.primary.textColor : 'rgba(44,27,13,0.6)'}
                />
                <Text style={[styles.playButtonText, !canPlay && styles.playButtonTextDisabled]}>
                  {canPlay ? `Play Board ${selectedBoardLevel}` : 'Locked'}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        </ScrollView>

        <View style={styles.bottomBarWrap}>
          <BottomNavBar
            items={[
              {
                icon: 'book-open-page-variant',
                title: 'Recipe Book',
                subtitle: `${completedRecipes.length}/${RECIPES.length}`,
                onPress: onRecipes || noop,
              },
              {
                icon: 'basket',
                title: 'Pantry',
                subtitle: `${pantry} items`,
                onPress: () => setModalKey('pantry'),
              },
              {
                icon: 'target',
                title: 'Challenges',
                subtitle: `${challengesDone}/${CHALLENGES.length} solved`,
                badge: claimableCount,
                onPress: () => setModalKey('challenges'),
              },
            ]}
          />
        </View>
      </Animated.View>
    </KitchenScene>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  scrollContent: {
    paddingBottom: 12,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: theme.spacing.l,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.woodMid,
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  backButtonPressed: {
    transform: [{ scale: 0.96 }],
  },
  xpPill: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: 'rgba(253,230,138,0.32)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.27,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  xpPillInnerBorder: {
    position: 'absolute',
    top: 2,
    left: 2,
    right: 2,
    bottom: 2,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  xpBadgeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    marginRight: 12,
  },
  xpInfo: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 8,
  },
  xpTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  xpLabel: {
    color: theme.parchment,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  xpValue: {
    color: theme.gold,
    fontSize: 11,
    fontWeight: '900',
  },
  xpLevel: {
    color: '#3A2712',
    fontSize: 13,
    fontWeight: '900',
    marginLeft: 2,
  },
  xpTrack: {
    width: '100%',
    height: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.35)',
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: theme.gold,
  },
  boardCard: {
    width: '100%',
    marginTop: theme.spacing.l,
    padding: theme.spacing.l,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.borderSoft,
    ...theme.shadow.medium,
  },
  boardCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.m,
  },
  boardCardTitle: {
    color: theme.textPrimary,
    fontSize: theme.fontSize.title,
    fontWeight: theme.fontWeight.bold,
    marginBottom: 2,
  },
  boardCardSubtitle: {
    color: theme.textSecondary,
    fontSize: theme.fontSize.caption,
  },
  boardCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(253,230,138,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardCardEmoji: {
    fontSize: 20,
  },
  boardStrip: {
    paddingVertical: 4,
  },
  overflowText: {
    color: theme.textSecondary,
    fontSize: 11,
    marginTop: 8,
  },
  playButton: {
    marginTop: 16,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 14,
  },
  playButtonPressed: {
    opacity: 0.92,
  },
  playButtonGradient: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  playButtonText: {
    color: '#2C1B0D',
    fontWeight: '900',
    fontSize: 15,
  },
  playButtonTextDisabled: {
    color: 'rgba(44,27,13,0.6)',
  },
  bottomBarWrap: {
    paddingTop: 10,
    paddingBottom: 8,
  },
});
