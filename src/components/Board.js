import React, { useEffect, useRef } from 'react';
import {
  View, Text, Pressable, StyleSheet, Animated, Dimensions, ImageBackground, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ChefHatIcon from './ChefHatIcon';
import { CELL } from '../game/logic';
import { TERRITORY_COLORS, shade, SEAM_GROOVE, SEAM_GOLD, SEAM_GOLD_SOFT } from '../theme';

// Region (territory) seams are an inlaid brass wire set into a carved
// groove — a warm shadow band with a bright gold hairline riding on top —
// rather than a flat black CSS border. This is the single biggest fix for
// the "flat, black-gridded" board.
const SEAM_OUTER = 3.5; // width of the dark groove undertone
const SEAM_INNER = 1.3; // width of the bright brass hairline centered on it
const WOOD_PAD = 14;
const RIM = 4;

export default function Board({
  puzzle,
  board,
  invalidCells,
  violationCells = [],
  hintCell,
  onCellPress,
  hatColor = '#FFF8F0',
  glowCells = [],
  givenCell = null,
  givenCells = null,
}) {
  const size = puzzle.size;
  const { width } = Dimensions.get('window');
  const maxGrid = Math.min(width - 36, 390);
  const cell = Math.floor(maxGrid / size);
  const grid = cell * size;
  const frame = grid + WOOD_PAD * 2;

  const givenSet = new Set(
    (givenCells || (givenCell ? [givenCell] : [])).map(([r, c]) => `${r},${c}`)
  );
  const violationSet = new Set(violationCells.map((v) => `${v.r},${v.c}`));

  const goodKey = glowCells.map((v) => `${v.r},${v.c}`).join('|');
  const badKey = invalidCells.map((v) => `${v.r},${v.c}`).join('|');

  return (
    <View style={[styles.wrap, { width: frame + RIM * 2, height: frame + RIM * 2 }]}>
      <BoardFX size={frame + RIM * 2} goodKey={goodKey} badKey={badKey} />
      <View style={[styles.stage, { width: frame, height: frame, margin: RIM }]}>
        <ImageBackground
          source={require('../assets/wooden_board.png')}
          style={styles.wood}
          imageStyle={styles.woodImg}
          resizeMode="cover"
        >
          {/* Varnish gloss across the top of the frame */}
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,232,195,0.14)', 'rgba(255,232,195,0)']}
            style={styles.stageGloss}
          />

          <View style={[styles.grid, { width: grid, height: grid, margin: WOOD_PAD }]}>
            {board.map((row, r) => (
              <View key={r} style={{ flexDirection: 'row' }}>
                {row.map((val, c) => {
                  const rid = puzzle.regions[r][c];
                  const bg = TERRITORY_COLORS[rid % TERRITORY_COLORS.length];
                  return (
                    <Cell
                      key={c}
                      size={cell}
                      bg={bg}
                      seams={{
                        top: isSeamEdge(puzzle.regions, r, c, 't', size),
                        bottom: isSeamEdge(puzzle.regions, r, c, 'b', size),
                        left: isSeamEdge(puzzle.regions, r, c, 'l', size),
                        right: isSeamEdge(puzzle.regions, r, c, 'r', size),
                      }}
                      val={val}
                      invalid={invalidCells.some((v) => v.r === r && v.c === c)}
                      violation={violationSet.has(`${r},${c}`)}
                      hint={hintCell && hintCell.r === r && hintCell.c === c}
                      glow={glowCells.some((v) => v.r === r && v.c === c)}
                      given={givenSet.has(`${r},${c}`)}
                      hatColor={hatColor}
                      onPress={() => onCellPress(r, c)}
                    />
                  );
                })}
              </View>
            ))}

            {/* Inset ambient-occlusion frame — makes the whole grid read as
                carved into the board rather than pasted on top of it. */}
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <LinearGradient
                colors={['rgba(10,6,3,0.4)', 'rgba(10,6,3,0)']}
                style={styles.insetTop}
              />
              <LinearGradient
                colors={['rgba(10,6,3,0.34)', 'rgba(10,6,3,0)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.insetLeft}
              />
              <LinearGradient
                colors={['rgba(10,6,3,0)', 'rgba(10,6,3,0.3)']}
                style={styles.insetBottom}
              />
              <LinearGradient
                colors={['rgba(10,6,3,0)', 'rgba(10,6,3,0.26)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.insetRight}
              />
            </View>

            {/* Brass corner rivets — the finishing touch that reads as a
                crafted, inlaid game board rather than a plain grid. */}
            <Rivet corner="tl" />
            <Rivet corner="tr" />
            <Rivet corner="bl" />
            <Rivet corner="br" />
          </View>
        </ImageBackground>
      </View>
    </View>
  );
}

/** Small polished-brass rivet decorating each corner of the grid inlay. */
function Rivet({ corner }) {
  const pos =
    corner === 'tl' ? { top: -5, left: -5 } :
    corner === 'tr' ? { top: -5, right: -5 } :
    corner === 'bl' ? { bottom: -5, left: -5 } :
    { bottom: -5, right: -5 };
  return (
    <View pointerEvents="none" style={[styles.rivet, pos]}>
      <LinearGradient
        colors={['#FFE7B0', '#D8A34E', '#8A5A24']}
        start={{ x: 0.25, y: 0.2 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.rivetFace}
      />
      <View style={styles.rivetShine} />
    </View>
  );
}

/** Green lap around the board on correct place; red flash on mistake. */
function BoardFX({ size, goodKey, badKey }) {
  const lap = useRef(new Animated.Value(0)).current;
  const rimGlow = useRef(new Animated.Value(0)).current;
  const redFlash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!goodKey) return;
    lap.setValue(0);
    rimGlow.setValue(0);
    Animated.parallel([
      Animated.timing(lap, {
        toValue: 1,
        duration: 720,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.timing(rimGlow, { toValue: 1, duration: 120, useNativeDriver: false }),
        Animated.timing(rimGlow, { toValue: 0.55, duration: 280, useNativeDriver: false }),
        Animated.timing(rimGlow, { toValue: 0, duration: 320, useNativeDriver: false }),
      ]),
    ]).start();
  }, [goodKey, lap, rimGlow]);

  useEffect(() => {
    if (!badKey) return;
    redFlash.setValue(0);
    Animated.sequence([
      Animated.timing(redFlash, { toValue: 1, duration: 70, useNativeDriver: false }),
      Animated.timing(redFlash, { toValue: 0.25, duration: 90, useNativeDriver: false }),
      Animated.timing(redFlash, { toValue: 1, duration: 70, useNativeDriver: false }),
      Animated.timing(redFlash, { toValue: 0, duration: 220, useNativeDriver: false }),
    ]).start();
  }, [badKey, redFlash]);

  const rimColor = rimGlow.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(74, 222, 128, 0)', 'rgba(74, 222, 128, 1)'],
  });
  const rimShadow = rimGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 14],
  });
  const redOpacity = redFlash.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.55],
  });
  const redBorder = redFlash.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(239, 68, 68, 0)', 'rgba(239, 68, 68, 1)'],
  });

  // Traveling highlight: map 0–1 around perimeter (top → right → bottom → left)
  const perim = (size - 10) * 4;
  const seg = perim / 4;
  const traveler = lap.interpolate({
    inputRange: [0, 1],
    outputRange: [0, perim],
  });

  const topW = traveler.interpolate({
    inputRange: [0, seg, seg + 0.01, perim],
    outputRange: [0, size - 10, size - 10, size - 10],
    extrapolate: 'clamp',
  });
  const topOpacity = lap.interpolate({
    inputRange: [0, 0.2, 0.26, 1],
    outputRange: [1, 1, 0, 0],
  });

  const rightH = traveler.interpolate({
    inputRange: [seg, seg * 2, seg * 2 + 0.01, perim],
    outputRange: [0, size - 10, size - 10, size - 10],
    extrapolate: 'clamp',
  });
  const rightOpacity = lap.interpolate({
    inputRange: [0.2, 0.25, 0.45, 0.52, 1],
    outputRange: [0, 1, 1, 0, 0],
  });

  const bottomW = traveler.interpolate({
    inputRange: [seg * 2, seg * 3, seg * 3 + 0.01, perim],
    outputRange: [0, size - 10, size - 10, size - 10],
    extrapolate: 'clamp',
  });
  const bottomOpacity = lap.interpolate({
    inputRange: [0.45, 0.5, 0.7, 0.78, 1],
    outputRange: [0, 1, 1, 0, 0],
  });

  const leftH = traveler.interpolate({
    inputRange: [seg * 3, seg * 4],
    outputRange: [0, size - 10],
    extrapolate: 'clamp',
  });
  const leftOpacity = lap.interpolate({
    inputRange: [0.7, 0.75, 0.95, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}>
      {/* Success rim glow */}
      <Animated.View
        style={[
          styles.fxRim,
          {
            borderColor: rimColor,
            shadowRadius: rimShadow,
            shadowOpacity: rimGlow,
          },
        ]}
      />

      {/* Traveling green edge */}
      <Animated.View
        style={[
          styles.fxEdgeH,
          { top: 3, left: 5, height: 4, width: topW, opacity: topOpacity },
        ]}
      />
      <Animated.View
        style={[
          styles.fxEdgeV,
          { top: 5, right: 3, width: 4, height: rightH, opacity: rightOpacity },
        ]}
      />
      <View style={{ position: 'absolute', bottom: 3, right: 5, left: 5, height: 4, alignItems: 'flex-end' }}>
        <Animated.View style={[styles.fxEdgeH, { height: 4, width: bottomW, opacity: bottomOpacity }]} />
      </View>
      <View style={{ position: 'absolute', bottom: 5, left: 3, top: 5, width: 4, justifyContent: 'flex-end' }}>
        <Animated.View style={[styles.fxEdgeV, { width: 4, height: leftH, opacity: leftOpacity }]} />
      </View>

      {/* Error red flash */}
      <Animated.View
        style={[
          styles.fxRim,
          {
            borderColor: redBorder,
            borderWidth: 4,
            backgroundColor: 'transparent',
          },
        ]}
      />
      <Animated.View
        style={[
          styles.fxRedWash,
          { opacity: redOpacity },
        ]}
      />
    </View>
  );
}

// Whether one side of a cell sits on a real region boundary: true where two
// different territories meet (or the outer edge), false where cells share a
// territory and should blend together with no line at all.
function isSeamEdge(regions, r, c, side, n) {
  return (
    side === 't' ? (r === 0 || regions[r - 1][c] !== regions[r][c]) :
    side === 'b' ? (r === n - 1 || regions[r + 1][c] !== regions[r][c]) :
    side === 'l' ? (c === 0 || regions[r][c - 1] !== regions[r][c]) :
    (c === n - 1 || regions[r][c + 1] !== regions[r][c])
  );
}

function Cell({
  size, bg, seams, val, invalid, violation, hint, glow, given, hatColor, onPress,
}) {
  const scale = useRef(new Animated.Value(val === CELL.HAT ? 1 : 0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const cellFlash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (val === CELL.HAT) {
      scale.setValue(0.2);
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5, tension: 200 }).start();
    } else {
      Animated.timing(scale, { toValue: 0, duration: 80, useNativeDriver: true }).start();
    }
  }, [val, scale]);

  useEffect(() => {
    if (!invalid) return;
    Animated.sequence([
      Animated.timing(shake, { toValue: 5, duration: 28, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -5, duration: 28, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 4, duration: 28, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 28, useNativeDriver: true }),
    ]).start();
  }, [invalid, shake]);

  useEffect(() => {
    if (!glow) return;
    cellFlash.setValue(0);
    Animated.sequence([
      Animated.timing(cellFlash, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(cellFlash, { toValue: 0, duration: 320, useNativeDriver: true }),
    ]).start();
  }, [glow, cellFlash]);

  const isActive = val === CELL.HAT;
  const lightShade = shade(bg, 0.16);
  const darkShade = shade(bg, -0.15);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => Animated.spring(press, { toValue: 0.9, useNativeDriver: true, friction: 6 }).start()}
      onPressOut={() => Animated.spring(press, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start()}
    >
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            transform: [{ translateX: shake }, { scale: press }],
          },
          hint && styles.hint,
          given && isActive && styles.given,
        ]}
      >
        {/* Base tile — light-to-dark diagonal bevel so every square reads as
            a raised, carved tile instead of a flat paint swatch. */}
        <LinearGradient
          pointerEvents="none"
          colors={[lightShade, bg, darkShade]}
          locations={[0, 0.52, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Soft catch-light top/left — subtle, self-colored, no hard lines */}
        <View pointerEvents="none" style={[styles.bevelTop, { backgroundColor: 'rgba(255,255,255,0.20)' }]} />
        <View pointerEvents="none" style={[styles.bevelLeft, { backgroundColor: 'rgba(255,255,255,0.12)' }]} />

        {/* Gold-inlay seams — only where two different territories actually
            meet, so cells sharing a region blend into one smooth pool of
            color instead of a checkerboard of black grid lines. */}
        {seams?.top && (
          <>
            <View pointerEvents="none" style={[styles.seamH, { top: 0, height: SEAM_OUTER, backgroundColor: SEAM_GROOVE }]} />
            <View pointerEvents="none" style={[styles.seamH, { top: (SEAM_OUTER - SEAM_INNER) / 2, height: SEAM_INNER, backgroundColor: SEAM_GOLD_SOFT }]} />
          </>
        )}
        {seams?.bottom && (
          <>
            <View pointerEvents="none" style={[styles.seamH, { bottom: 0, height: SEAM_OUTER, backgroundColor: SEAM_GROOVE }]} />
            <View pointerEvents="none" style={[styles.seamH, { bottom: (SEAM_OUTER - SEAM_INNER) / 2, height: SEAM_INNER, backgroundColor: SEAM_GOLD }]} />
          </>
        )}
        {seams?.left && (
          <>
            <View pointerEvents="none" style={[styles.seamV, { left: 0, width: SEAM_OUTER, backgroundColor: SEAM_GROOVE }]} />
            <View pointerEvents="none" style={[styles.seamV, { left: (SEAM_OUTER - SEAM_INNER) / 2, width: SEAM_INNER, backgroundColor: SEAM_GOLD_SOFT }]} />
          </>
        )}
        {seams?.right && (
          <>
            <View pointerEvents="none" style={[styles.seamV, { right: 0, width: SEAM_OUTER, backgroundColor: SEAM_GROOVE }]} />
            <View pointerEvents="none" style={[styles.seamV, { right: (SEAM_OUTER - SEAM_INNER) / 2, width: SEAM_INNER, backgroundColor: SEAM_GOLD }]} />
          </>
        )}

        {/* Soft glass sheen across the top third */}
        <View style={styles.cellSheen} pointerEvents="none" />
        <Animated.View
          pointerEvents="none"
          style={[styles.cellGoodFlash, { opacity: cellFlash }]}
        />

        {/* Transient flash the instant an illegal hat is dropped */}
        {invalid && <View pointerEvents="none" style={styles.invalidWash} />}

        {/* Persistent ring while a placed hat still breaks a rule */}
        {violation && !invalid && <View pointerEvents="none" style={styles.violationRing} />}

        {isActive && (
          <Animated.View style={[{ transform: [{ scale }] }, styles.pieceShadow]}>
            <ChefHatIcon color={hatColor} size={size * 0.72} />
          </Animated.View>
        )}
        {val === CELL.MARK && (
          <Text style={[styles.mark, { fontSize: Math.max(16, size * 0.4) }]}>×</Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
  },
  stage: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(90, 60, 35, 0.85)',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 14,
  },
  stageGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '18%',
  },
  wood: {
    width: '100%',
    height: '100%',
  },
  woodImg: {
    borderRadius: 16,
  },
  grid: {
    overflow: 'visible',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(139, 94, 46, 0.85)',
    backgroundColor: 'rgba(20,14,10,0.15)',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  insetTop: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 12,
  },
  insetLeft: {
    position: 'absolute', top: 0, left: 0, bottom: 0, width: 10,
  },
  insetBottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 12,
  },
  insetRight: {
    position: 'absolute', top: 0, right: 0, bottom: 0, width: 10,
  },
  fxRim: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 3,
    shadowColor: '#4ADE80',
    shadowOffset: { width: 0, height: 0 },
  },
  fxEdgeH: {
    position: 'absolute',
    backgroundColor: '#4ADE80',
    borderRadius: 2,
    shadowColor: '#4ADE80',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  fxEdgeV: {
    position: 'absolute',
    backgroundColor: '#4ADE80',
    borderRadius: 2,
    shadowColor: '#4ADE80',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  fxRedWash: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    backgroundColor: '#EF4444',
  },
  bevelTop: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
  },
  bevelLeft: {
    position: 'absolute', top: 0, left: 0, bottom: 0, width: 1.5,
  },
  seamH: {
    position: 'absolute', left: 0, right: 0,
  },
  seamV: {
    position: 'absolute', top: 0, bottom: 0,
  },
  rivet: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1.5 },
    elevation: 4,
  },
  rivetFace: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  rivetShine: {
    position: 'absolute',
    top: 1.5,
    left: 2,
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  cellSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '32%',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  cellGoodFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  invalidWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(196, 58, 46, 0.62)',
  },
  violationRing: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2.5,
    borderColor: 'rgba(239, 68, 68, 0.85)',
    backgroundColor: 'rgba(196, 58, 46, 0.16)',
  },
  hint: {
    borderWidth: 3,
    borderColor: '#F8FAFC',
  },
  given: {
    borderWidth: 3,
    borderColor: '#FDE68A',
  },
  pieceShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  mark: {
    color: 'rgba(20, 16, 12, 0.75)',
    fontWeight: '900',
  },
});
