import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';

const STATION_ICONS = {
  garden: 'leaf',
  spice: 'chili-mild',
  morning: 'weather-sunny',
  dairy: 'cheese',
  bakery: 'bread-slice',
  farm: 'tractor',
  bistro: 'glass-wine',
  steak: 'fire',
  seafood: 'fish',
  atelier: 'star-four-points',
};

function PathNode({ station, index, unlocked, active, complete, onPress }) {
  const icon = STATION_ICONS[station.id] || 'silverware-fork-knife';
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: theme.motion.slow,
      delay: Math.min(index, 8) * 55,
      easing: Easing.out(Easing.back(1.2)),
      useNativeDriver: true,
    }).start();
  }, []);

  const translateY = enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  return (
    <Animated.View style={[styles.nodeWrap, { opacity: enter, transform: [{ translateY }] }]}>
      <Pressable
        onPress={unlocked ? onPress : undefined}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityState={{ disabled: !unlocked, selected: !!active }}
        style={({ pressed }) => [styles.tile, pressed && unlocked && styles.tilePressed]}
      >
        {active ? <View style={styles.activeGlow} pointerEvents="none" /> : null}
        <LinearGradient
          colors={unlocked ? ['#7A5230', '#4A2F18'] : ['#3A2E22', '#241B14']}
          start={[0, 0]}
          end={[0, 1]}
          style={[styles.tileFrame, active && styles.tileFrameActive]}
        >
          <View style={styles.tileInnerBorder} pointerEvents="none" />
          <LinearGradient
            colors={unlocked ? ['#3D9B6E', '#1F7A52'] : ['#4a4238', '#332c24']}
            style={styles.tileIconPlate}
          >
            <MaterialCommunityIcons
              name={icon}
              size={22}
              color={unlocked ? '#FFF8F0' : 'rgba(255,248,240,0.4)'}
            />
          </LinearGradient>
          {!unlocked ? (
            <View style={styles.lockBadge}>
              <MaterialCommunityIcons name="lock" size={12} color={theme.parchment} />
            </View>
          ) : complete ? (
            <View style={styles.checkBadge}>
              <MaterialCommunityIcons name="check-bold" size={11} color="#1C140E" />
            </View>
          ) : null}
        </LinearGradient>
      </Pressable>
      <View style={[styles.labelChip, active && styles.labelChipActive]}>
        <Text numberOfLines={1} style={[styles.labelText, active && styles.labelTextActive]}>
          L{index + 1}: {station.name}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function LevelPathMap({ stations, maxBoard, selectedStationId, onSelect }) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerBadge}>
          <MaterialCommunityIcons name="map-marker-path" size={14} color={theme.goldDeep} />
        </View>
        <Text style={styles.headerTitle}>Level Sections</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {stations.map((station, index) => {
          const unlocked = maxBoard >= station.minBoard;
          const complete = maxBoard > station.maxBoard;
          const active = selectedStationId === station.id;
          const isLast = index === stations.length - 1;
          return (
            <React.Fragment key={station.id}>
              <PathNode
                station={station}
                index={index}
                unlocked={unlocked}
                active={active}
                complete={complete}
                onPress={() => onSelect(station.id)}
              />
              {!isLast ? (
                <View style={styles.connector}>
                  <View style={styles.connectorDot} />
                  <View style={styles.connectorDot} />
                  <View style={styles.connectorDot} />
                </View>
              ) : null}
            </React.Fragment>
          );
        })}
      </ScrollView>
    </View>
  );
}

const NODE = 68;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: theme.radius.xl,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.borderSoft,
    paddingVertical: theme.spacing.l,
    paddingLeft: theme.spacing.l,
    ...theme.shadow.medium,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.m,
    paddingRight: theme.spacing.l,
  },
  headerBadge: {
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: 'rgba(232,160,74,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.s,
  },
  headerTitle: {
    color: theme.textPrimary,
    fontSize: theme.fontSize.subtitle,
    fontWeight: theme.fontWeight.bold,
    letterSpacing: 0.3,
  },
  scrollContent: {
    alignItems: 'flex-start',
    paddingRight: theme.spacing.l,
  },
  nodeWrap: {
    width: NODE + 14,
    alignItems: 'center',
  },
  tile: {
    width: NODE,
    height: NODE,
  },
  tilePressed: {
    transform: [{ scale: 0.95 }],
  },
  activeGlow: {
    position: 'absolute',
    left: -6,
    right: -6,
    top: -6,
    bottom: -6,
    borderRadius: 20,
    backgroundColor: 'rgba(253,230,138,0.22)',
  },
  tileFrame: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.35)',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  tileFrameActive: {
    borderColor: theme.gold,
  },
  tileInnerBorder: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  tileIconPlate: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  lockBadge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.woodDark,
    borderWidth: 1.5,
    borderColor: 'rgba(255,220,170,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.gold,
    borderWidth: 1.5,
    borderColor: theme.woodDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelChip: {
    marginTop: 10,
    maxWidth: NODE + 20,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  labelChipActive: {
    backgroundColor: 'rgba(253,230,138,0.16)',
  },
  labelText: {
    color: theme.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  labelTextActive: {
    color: theme.gold,
  },
  connector: {
    width: 20,
    height: NODE,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 3,
  },
  connectorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.pathDot,
  },
});
