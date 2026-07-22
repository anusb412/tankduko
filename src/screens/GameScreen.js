import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, Animated, ImageBackground, Dimensions, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Board from '../components/Board';
import AmbientParticles from '../components/AmbientParticles';
import ChefHatIcon from '../components/ChefHatIcon';
import {
  CELL, emptyBoard, generatePuzzle, isSolved, nextHint,
  puzzleParamsForLevel, freshSeed, resolveBoardCellAction,
  violatesPlacement, findViolations,
} from '../game/logic';
import { grantBoardReward, loadProgress } from '../store/progress';
import { INGREDIENTS, getKitchenForLevel } from '../game/food';
import { theme } from '../theme';

const { width: SW } = Dimensions.get('window');
const MAX_LIVES = 3;

export default function GameScreen({ level, seed, onBack, onWin }) {
  const boardLevel = typeof level === 'number' ? level : 1;
  const puzzleParams = puzzleParamsForLevel(boardLevel);
  const gridSize = puzzleParams.size;
  const kitchen = getKitchenForLevel(boardLevel);

  const [puzzle, setPuzzle] = useState(null);
  const [board, setBoard] = useState(null);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [lives, setLives] = useState(MAX_LIVES);
  const [invalidCells, setInvalidCells] = useState([]);
  const [violationCells, setViolationCells] = useState([]);
  const [glowCells, setGlowCells] = useState([]);
  const [hintCell, setHintCell] = useState(null);
  const [status, setStatus] = useState('playing');
  const [hapticsOn, setHapticsOn] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [earnedIngredients, setEarnedIngredients] = useState([]);
  const [runId, setRunId] = useState(0);
  const startRef = useRef(Date.now());
  const timerRef = useRef(null);
  const overlay = useRef(new Animated.Value(0)).current;
  const pan = useRef(new Animated.Value(0)).current;
  const puzzleSeedRef = useRef(seed || freshSeed());

  // Slow ambient background drift — the kitchen behind the action feels alive.
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pan, { toValue: 1, duration: 36000, useNativeDriver: true }),
        Animated.timing(pan, { toValue: 0, duration: 36000, useNativeDriver: true }),
      ])
    ).start();
  }, [pan]);

  // Entrance choreography — HUD, board and dock settle in together whenever
  // a fresh board loads, instead of just popping onto the screen.
  const stageAnim = useRef(new Animated.Value(0)).current;
  const hudAnim = useRef(new Animated.Value(0)).current;

  // Gentle breathing glow behind the board — keeps the stage from feeling static.
  const breathAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathAnim, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [breathAnim]);

  // Shake the life-hats row whenever a life is lost.
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 1, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -1, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 1, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  };

  // Warning pulse once the chef is down to their last life.
  const lowPulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (lives === 1 && status === 'playing') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(lowPulse, { toValue: 1, duration: 520, useNativeDriver: true }),
          Animated.timing(lowPulse, { toValue: 0, duration: 520, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
    lowPulse.setValue(0);
  }, [lives, status, lowPulse]);

  useEffect(() => {
    const boardSeed = seed ?? freshSeed();
    puzzleSeedRef.current = boardSeed;

    let p;
    try {
      p = generatePuzzle({
        size: gridSize,
        seed: boardSeed,
        boardLevel,
        maxDifficulty: puzzleParams.maxDifficulty,
        givenCount: puzzleParams.givenCount,
      });
    } catch (error) {
      console.error('GameScreen: failed to generate puzzle, retrying with fallback seed', error);
      try {
        const fallbackSeed = freshSeed();
        puzzleSeedRef.current = fallbackSeed;
        p = generatePuzzle({
          size: gridSize,
          seed: fallbackSeed,
          boardLevel,
          maxDifficulty: puzzleParams.maxDifficulty,
          givenCount: puzzleParams.givenCount,
        });
      } catch (fallbackError) {
        console.error('GameScreen: fallback puzzle generation failed, using default board', fallbackError);
        puzzleSeedRef.current = 1;
        p = generatePuzzle({ size: 5, seed: 1, boardLevel: 1, maxDifficulty: 1, givenCount: 1 });
      }
    }

    setPuzzle(p);
    const ib = emptyBoard(p.size);
    const givens = p.givens || (p.given ? [p.given] : []);
    for (const [gr, gc] of givens) ib[gr][gc] = CELL.HAT;
    setBoard(ib);
    setHistory([]);
    setFuture([]);
    setLives(MAX_LIVES);
    setStatus('playing');
    setHintCell(null);
    setInvalidCells([]);
    setViolationCells([]);
    setGlowCells([]);
    setEarnedIngredients([]);
    startRef.current = Date.now();
    setElapsed(0);
    loadProgress().then((pr) => setHapticsOn(pr.haptics !== false));

    stageAnim.setValue(0);
    hudAnim.setValue(0);
    Animated.stagger(90, [
      Animated.timing(hudAnim, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(stageAnim, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
    ]).start();
  }, [level, seed, gridSize, boardLevel, puzzleParams.maxDifficulty, puzzleParams.givenCount, runId]);

  useEffect(() => {
    if (!board || !puzzle) return;
    setViolationCells(findViolations(board, puzzle.regions));
  }, [board, puzzle]);

  useEffect(() => {
    if (status !== 'playing') {
      if (timerRef.current) clearInterval(timerRef.current);
      Animated.timing(overlay, { toValue: 1, duration: 260, useNativeDriver: true }).start();
      return;
    }
    overlay.setValue(0);
    timerRef.current = setInterval(() => setElapsed(Date.now() - startRef.current), 250);
    return () => clearInterval(timerRef.current);
  }, [status, overlay]);

  const tapTimerRef = useRef(null);
  const tapCellRef = useRef(null);

  if (!puzzle || !board) {
    return (
      <View style={[styles.root, styles.loadingRoot]}>
        <View style={styles.loadingCard}>
          <MaterialCommunityIcons name="chef-hat" size={32} color={theme.gold} />
          <Text style={styles.loading}>Preparing kitchen…</Text>
        </View>
      </View>
    );
  }

  const pushHistory = (b) => {
    setHistory((h) => [...h, b.map((r) => r.slice())]);
    setFuture([]);
  };

  const loseLife = () => {
    triggerShake();
    if (hapticsOn) {
      try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {}
    }
    setLives((l) => {
      const nl = l - 1;
      if (nl <= 0) setStatus('failed');
      return nl;
    });
  };

  const handleCell = (r, c) => {
    if (status !== 'playing') return;
    const givens = puzzle.givens || (puzzle.given ? [puzzle.given] : []);
    if (givens.some(([gr, gc]) => gr === r && gc === c)) return;
    setHintCell(null);

    const current = board[r][c];
    const next = board.map((row) => row.slice());

    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }

    if (tapCellRef.current && tapCellRef.current.r === r && tapCellRef.current.c === c) {
      tapCellRef.current = null;
      const nextValue = resolveBoardCellAction({ currentValue: current, isDoubleTap: true });

      if (nextValue === CELL.EMPTY) {
        // Tapping a placed hat always picks it back up — no rule check needed.
        next[r][c] = CELL.EMPTY;
        pushHistory(board);
        setBoard(next);
        return;
      }

      // nextValue === CELL.HAT: a double tap always places a hat, legal or
      // not. An illegal placement costs a life but the hat stays on the
      // board (highlighted) until the player removes it — it is never
      // silently swapped for an X.
      const illegal = !!violatesPlacement(board, puzzle.regions, r, c);
      next[r][c] = CELL.HAT;
      pushHistory(board);
      setBoard(next);

      if (illegal) {
        setInvalidCells([{ r, c }]);
        setTimeout(() => setInvalidCells([]), 650);
        loseLife();
        return;
      }

      setGlowCells([{ r, c }]);
      setTimeout(() => setGlowCells([]), 750);
      if (hapticsOn) {
        try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
      }
      if (isSolved(next, puzzle.regions)) {
        const time = Date.now() - startRef.current;
        grantBoardReward(boardLevel, time, puzzleSeedRef.current).then(({ ingredients }) => {
          setEarnedIngredients(ingredients);
          setStatus('won');
          onWin && onWin({ ingredients, level: boardLevel });
        });
      }
      return;
    }

    tapCellRef.current = { r, c };
    tapTimerRef.current = setTimeout(() => {
      tapCellRef.current = null;
      tapTimerRef.current = null;
      const nextValue = resolveBoardCellAction({
        currentValue: current,
        isDoubleTap: false,
      });
      next[r][c] = nextValue;
      pushHistory(board);
      setBoard(next);
    }, 220);
  };

  const undo = () =>
    setHistory((h) => {
      if (!h.length) return h;
      const prev = h[h.length - 1];
      setFuture((f) => [...f, board.map((r) => r.slice())]);
      setBoard(prev);
      return h.slice(0, -1);
    });

  const redo = () =>
    setFuture((f) => {
      if (!f.length) return f;
      const n = f[f.length - 1];
      setHistory((h) => [...h, board.map((r) => r.slice())]);
      setBoard(n);
      return f.slice(0, -1);
    });

  /** Clear marks / placements but keep this layout. */
  const resetBoard = () => {
    const ib = emptyBoard(puzzle.size);
    const givens = puzzle.givens || (puzzle.given ? [puzzle.given] : []);
    for (const [gr, gc] of givens) ib[gr][gc] = CELL.HAT;
    setBoard(ib);
    setHistory([]);
    setFuture([]);
    setLives(MAX_LIVES);
    setStatus('playing');
    setHintCell(null);
    setInvalidCells([]);
    setGlowCells([]);
    setViolationCells([]);
    startRef.current = Date.now();
    setElapsed(0);
  };

  /** Brand-new guaranteed-solvable puzzle for this board level. */
  const playFresh = () => {
    setPuzzle(null);
    setBoard(null);
    setRunId((id) => id + 1);
  };

  const hint = () => {
    const s = nextHint(board, puzzle.solution);
    if (!s) return;
    setHintCell({ r: s[0], c: s[1] });
    if (hapticsOn) {
      try { Haptics.selectionAsync(); } catch {}
    }
  };

  const mins = Math.floor(elapsed / 60000);
  const secs = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
  const bgScale = pan.interpolate({ inputRange: [0, 1], outputRange: [1.06, 1.14] });
  const bgX = pan.interpolate({ inputRange: [0, 1], outputRange: [-10, 12] });

  const hudTranslateY = hudAnim.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] });
  const stageOpacity = stageAnim;
  const stageScale = stageAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  const dockTranslateY = stageAnim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] });
  const spotlightScale = breathAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] });
  const spotlightOpacity = breathAnim.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] });
  const shakeTranslate = shakeAnim.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] });
  const lowGlowOpacity = lowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.55] });

  return (
    <View style={styles.root}>
      {/* Living kitchen world */}
      <Animated.View
        style={[StyleSheet.absoluteFill, { transform: [{ scale: bgScale }, { translateX: bgX }] }]}
      >
        <ImageBackground
          source={require('../assets/LandingPageAssets/backdrop.png')}
          style={StyleSheet.absoluteFill}
          blurRadius={2}
        />
      </Animated.View>
      <LinearGradient
        colors={['rgba(10,6,4,0.35)', 'rgba(10,6,4,0.55)', 'rgba(10,6,4,0.82)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['rgba(232,160,74,0.18)', 'transparent', 'rgba(47,158,107,0.08)']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Top HUD — one unified glass panel instead of loose pieces */}
      <Animated.View style={[styles.topBar, { opacity: hudAnim, transform: [{ translateY: hudTranslateY }] }]}>
        <LinearGradient
          colors={['rgba(60,42,28,0.92)', 'rgba(24,16,10,0.96)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hudPanel}
        >
          <View style={styles.hudPanelShine} pointerEvents="none" />

          <GlossButton
            onPress={onBack}
            size={44}
            colors={['#5A4332', '#3A2A1E', '#241810']}
            accessibilityLabel="Leave kitchen"
          >
            <Ionicons name="arrow-back" size={19} color={theme.cream} />
          </GlossButton>

          <View style={styles.titleBadge}>
            <LinearGradient
              colors={['rgba(60,42,28,0.95)', 'rgba(28,18,12,0.98)']}
              style={styles.titleBadgeInner}
            >
              <View style={styles.titleRow}>
                <MaterialCommunityIcons name="chef-hat" size={13} color={theme.copper} style={{ marginRight: 5 }} />
                <Text style={styles.titleMain} numberOfLines={1}>{kitchen.name}</Text>
              </View>
              <Text style={styles.titleSub}>BOARD {boardLevel}</Text>
            </LinearGradient>
          </View>

          <View style={styles.statsCol}>
            <View style={styles.livesWrap}>
              <Animated.View
                style={[styles.lowGlow, { opacity: lowGlowOpacity }]}
                pointerEvents="none"
              />
              <Animated.View style={[styles.livesRow, { transform: [{ translateX: shakeTranslate }] }]}>
                {Array.from({ length: MAX_LIVES }).map((_, i) => (
                  <LifeHat key={i} active={i < lives} />
                ))}
              </Animated.View>
            </View>
            <View style={styles.timerBadge}>
              <Ionicons name="time-outline" size={12} color={theme.copper} />
              <Text style={styles.timerTxt}>{mins}:{secs}</Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Board stage */}
      <View style={styles.stage}>
        <Animated.View
          style={[
            styles.spotlight,
            { opacity: spotlightOpacity, transform: [{ scale: spotlightScale }] },
          ]}
          pointerEvents="none"
        />
        {status === 'playing' && (
          <AmbientParticles
            mode="drift"
            count={7}
            colors={['rgba(253,230,138,0.5)', 'rgba(232,160,74,0.4)', 'rgba(243,227,195,0.35)']}
          />
        )}
        <Animated.View style={{ opacity: stageOpacity, transform: [{ scale: stageScale }] }}>
          <Board
            puzzle={puzzle}
            board={board}
            invalidCells={invalidCells}
            violationCells={violationCells}
            hintCell={hintCell}
            glowCells={glowCells}
            hatColor="#FFF8F0"
            onCellPress={handleCell}
            givenCells={puzzle.givens || (puzzle.given ? [puzzle.given] : [])}
          />
        </Animated.View>
      </View>

      {/* Glossy action dock */}
      <Animated.View style={[styles.dock, { opacity: stageOpacity, transform: [{ translateY: dockTranslateY }] }]}>
        <LinearGradient
          colors={['rgba(55,38,26,0.92)', 'rgba(22,14,10,0.96)']}
          style={styles.dockInner}
        >
          <DockBtn icon="undo" label="Undo" onPress={undo} disabled={!history.length} />
          <DockBtn icon="redo" label="Redo" onPress={redo} disabled={!future.length} />
          <DockBtn icon="lightbulb-on" label="Hint" onPress={hint} tone="blue" />
          <DockBtn icon="restart" label="Reset" onPress={resetBoard} />
        </LinearGradient>
      </Animated.View>

      {status !== 'playing' && (
        <Animated.View style={[styles.overlay, { opacity: overlay }]}>
          <LinearGradient
            colors={['rgba(8,5,3,0.4)', 'rgba(8,5,3,0.88)']}
            style={StyleSheet.absoluteFill}
          />
          {status === 'won' && (
            <AmbientParticles
              mode="confetti"
              count={26}
              burstKey={runId}
              colors={[theme.gold, theme.copper, theme.accentBright, theme.cream]}
            />
          )}
          <View style={styles.sheet}>
            <LinearGradient
              colors={
                status === 'won'
                  ? ['#2F9E6B', '#1F7A52']
                  : ['#EF4444', '#B91C1C']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.sheetBanner}
            >
              <Text style={styles.sheetBannerTxt}>
                {status === 'won' ? 'KITCHEN CLEAR' : 'OUT OF LIVES'}
              </Text>
            </LinearGradient>

            <View style={styles.medallionWrap}>
              <LinearGradient
                colors={status === 'won' ? ['#FFE7A8', '#FDBA53', '#E8A04A'] : ['#F87171', '#EF4444', '#B91C1C']}
                style={styles.medallion}
              >
                <MaterialCommunityIcons
                  name={status === 'won' ? 'trophy-award' : 'fire'}
                  size={30}
                  color="#2C1B0D"
                />
              </LinearGradient>
            </View>

            <Text style={styles.sheetTitle}>
              {status === 'won' ? 'Perfect plating!' : 'Burned the dish'}
            </Text>
            <Text style={styles.sheetBody}>
              {status === 'won'
                ? `Cleared in ${mins}:${secs}`
                : 'Reset and try a cleaner approach.'}
            </Text>

            {status === 'won' && (
              <View style={styles.starsRow}>
                {Array.from({ length: MAX_LIVES }).map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < lives ? 'star' : 'star-outline'}
                    size={22}
                    color={i < lives ? theme.gold : 'rgba(255,255,255,0.28)'}
                    style={styles.starIcon}
                  />
                ))}
              </View>
            )}

            {status === 'won' && earnedIngredients.length > 0 && (
              <View style={styles.loot}>
                {earnedIngredients.map((id, i) => {
                  const ing = INGREDIENTS[id];
                  if (!ing) return null;
                  return (
                    <View key={i} style={styles.lootChip}>
                      <Text style={styles.lootEmoji}>{ing.emoji}</Text>
                      <Text style={styles.lootName}>{ing.name}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            <Pressable
              onPress={playFresh}
              accessibilityRole="button"
              accessibilityLabel={status === 'won' ? 'Play again' : 'Try again'}
              style={styles.primaryWrap}
            >
              <LinearGradient
                colors={theme.button.success.colors}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryTxt}>
                  {status === 'won' ? 'Play Again' : 'Try Again'}
                </Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Leave kitchen"
              style={styles.ghostBtn}
            >
              <Text style={styles.ghostTxt}>Leave Kitchen</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

/** A single life indicator — a chef hat that goes dim and tips over when lost. */
function LifeHat({ active }) {
  return (
    <View style={[styles.lifeHatSlot, !active && styles.lifeHatSlotOff]}>
      <ChefHatIcon color={active ? '#FFF8F0' : 'rgba(239,68,68,0.6)'} size={22} dim={!active} />
    </View>
  );
}

function GlossButton({ children, onPress, size = 48, colors, accessibilityLabel }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
    >
      <LinearGradient
        colors={colors}
        style={[styles.glossBtn, { width: size, height: size, borderRadius: size * 0.3 }]}
      >
        <View style={styles.glossHighlight} />
        {children}
      </LinearGradient>
    </Pressable>
  );
}

function DockBtn({ icon, label, onPress, disabled, active, tone }) {
  const scale = useRef(new Animated.Value(1)).current;
  const colors = active
    ? tone === 'amber'
      ? ['#FBBF24', '#D97706', '#B45309']
      : theme.button.success.colors
    : tone === 'blue'
      ? ['#60A5FA', '#3B82F6', '#1D4ED8']
      : theme.button.secondary.colors;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      onPressIn={() =>
        !disabled && Animated.spring(scale, { toValue: 0.9, useNativeDriver: true, friction: 6 }).start()
      }
      onPressOut={() =>
        Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start()
      }
      style={styles.dockBtnHit}
    >
      <Animated.View style={[{ transform: [{ scale }], opacity: disabled ? 0.3 : 1 }]}>
        <LinearGradient colors={colors} style={styles.dockBtn}>
          <View style={styles.dockBtnShine} />
          <MaterialCommunityIcons name={icon} size={18} color="#FFF" style={styles.dockIconGlyph} />
          <Text style={styles.dockLabel}>{label}</Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0604' },
  loadingRoot: { alignItems: 'center', justifyContent: 'center' },
  loadingCard: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 28,
    paddingHorizontal: 36,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.borderSoft,
    ...theme.shadow.medium,
  },
  loading: {
    color: theme.creamMuted,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
  },

  topBar: {
    paddingHorizontal: 12,
    paddingTop: 6,
  },
  hudPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.24)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  hudPanelShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '42%',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  glossBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.28)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  glossHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  titleBadge: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.24)',
  },
  titleBadgeInner: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  titleMain: {
    color: theme.cream,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  titleSub: {
    color: theme.copper,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: 0.8,
  },
  statsCol: { alignItems: 'flex-end', gap: 5, minWidth: 96 },

  livesWrap: { position: 'relative' },
  livesRow: { flexDirection: 'row', gap: 4 },
  lowGlow: {
    position: 'absolute',
    top: -6,
    bottom: -6,
    left: -8,
    right: -8,
    borderRadius: 12,
    backgroundColor: 'rgba(239,68,68,0.9)',
  },
  lifeHatSlot: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lifeHatSlotOff: {
    transform: [{ rotate: '-16deg' }],
  },

  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(20,12,8,0.75)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.2)',
  },
  timerTxt: {
    color: theme.cream,
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.5,
  },

  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spotlight: {
    position: 'absolute',
    width: SW * 0.9,
    height: SW * 0.9,
    borderRadius: SW * 0.45,
    backgroundColor: 'rgba(255, 200, 120, 0.08)',
  },

  dock: {
    paddingHorizontal: 12,
    paddingBottom: 14,
  },
  dockInner: {
    flexDirection: 'row',
    borderRadius: 22,
    padding: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.28)',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  dockBtnHit: { flex: 1 },
  dockBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    minHeight: 58,
  },
  dockBtnShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '48%',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  dockIconGlyph: {
    marginBottom: 2,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  dockLabel: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#1A120B',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 34,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.2)',
  },
  sheetBanner: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  sheetBannerTxt: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 1.5,
  },
  medallionWrap: {
    alignItems: 'center',
    marginTop: -30,
    zIndex: 2,
  },
  medallion: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#1A120B',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  sheetTitle: {
    color: theme.cream,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
    textAlign: 'center',
    marginTop: 14,
  },
  sheetBody: {
    color: theme.creamMuted,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 14,
  },
  starIcon: { marginHorizontal: 3 },
  loot: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  lootChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(47,158,107,0.18)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.3)',
  },
  lootEmoji: { fontSize: 16 },
  lootName: { color: theme.cream, fontWeight: '700', fontSize: 13 },
  primaryWrap: {
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
  },
  primaryBtn: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryTxt: { color: '#FFF', fontSize: 17, fontWeight: '900' },
  ghostBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  ghostTxt: { color: theme.creamMuted, fontSize: 15, fontWeight: '700' },
});
