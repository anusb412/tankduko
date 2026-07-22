import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';
import { claimChallenge } from '../store/progress';

function ChallengeRow({ challenge, onClaimed }) {
  const [claiming, setClaiming] = useState(false);
  const { title, description, icon, value, target, pct, done, claimed, xpReward } = challenge;

  const handleClaim = async () => {
    if (!done || claimed || claiming) return;
    setClaiming(true);
    const result = await claimChallenge(challenge.id);
    setClaiming(false);
    if (result.success) onClaimed && onClaimed(result);
  };

  return (
    <View style={[styles.row, claimed && styles.rowClaimed]}>
      <View style={[styles.iconWrap, done && !claimed && styles.iconWrapReady]}>
        <MaterialCommunityIcons
          name={claimed ? 'check-circle' : icon}
          size={20}
          color={claimed ? theme.accentBright : done ? theme.gold : theme.textMuted}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.xp}>+{xpReward} XP</Text>
        </View>
        <Text style={styles.desc}>{description}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%` }, claimed && styles.fillClaimed]} />
        </View>
        <Text style={styles.progressText}>{value}/{target}</Text>
      </View>
      <Pressable
        onPress={handleClaim}
        disabled={!done || claimed || claiming}
        style={({ pressed }) => [
          styles.claimBtn,
          (!done || claimed) && styles.claimBtnDisabled,
          pressed && done && !claimed && styles.claimBtnPressed,
        ]}
      >
        <Text style={[styles.claimText, (!done || claimed) && styles.claimTextDisabled]}>
          {claimed ? 'Done' : done ? 'Claim' : 'Locked'}
        </Text>
      </Pressable>
    </View>
  );
}

export default function ChallengeList({ statuses, onClaimed }) {
  return (
    <View>
      {statuses.map((c) => (
        <ChallengeRow key={c.id} challenge={c} onClaimed={onClaimed} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(58,39,18,0.14)',
    padding: 12,
    marginBottom: 10,
  },
  rowClaimed: {
    opacity: 0.65,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(58,39,18,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconWrapReady: {
    backgroundColor: 'rgba(232,160,74,0.28)',
  },
  body: {
    flex: 1,
    marginRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: '#3A2712',
    fontSize: 13,
    fontWeight: '800',
  },
  xp: {
    color: '#8A5A17',
    fontSize: 11,
    fontWeight: '800',
  },
  desc: {
    color: '#6D4A26',
    fontSize: 11,
    marginTop: 2,
    marginBottom: 6,
  },
  track: {
    height: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(58,39,18,0.12)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#E8A04A',
  },
  fillClaimed: {
    backgroundColor: theme.accent,
  },
  progressText: {
    marginTop: 3,
    color: 'rgba(58,39,18,0.55)',
    fontSize: 9,
    fontWeight: '700',
  },
  claimBtn: {
    minWidth: 62,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#E8A04A',
    alignItems: 'center',
  },
  claimBtnDisabled: {
    backgroundColor: 'rgba(58,39,18,0.1)',
  },
  claimBtnPressed: {
    opacity: 0.85,
  },
  claimText: {
    color: '#3A2712',
    fontSize: 11,
    fontWeight: '900',
  },
  claimTextDisabled: {
    color: 'rgba(58,39,18,0.4)',
  },
});
