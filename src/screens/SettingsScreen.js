import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Switch, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import KitchenScene from '../components/KitchenScene';
import { getProgress, updateProgress, subscribeProgress, resetProgress } from '../store/progress';
import { theme } from '../theme';
import TopBar from '../components/TopBar';

export default function SettingsScreen({ onBack }) {
  const [prog, setProg] = useState(getProgress());

  useEffect(() => {
    return subscribeProgress(setProg);
  }, []);

  const toggleHaptics = (val) => updateProgress({ haptics: val });
  const toggleSound = (val) => updateProgress({ sound: val });

  const handleReset = () => {
    Alert.alert(
      'Reset Progress?',
      'Are you absolutely sure? This will wipe your Chef Level, completed recipes, and all puzzle progression. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            await resetProgress();
            Alert.alert('Reset', 'Your kitchen has been wiped clean.');
          },
        },
      ]
    );
  };

  return (
    <KitchenScene blur={6} intensity="heavy">
      <TopBar title="Settings" onBack={onBack} />

      <View style={styles.content}>
        <SectionLabel text="Preferences" />

        <View style={styles.settingCard}>
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,232,195,0.06)', 'rgba(255,232,195,0)']}
            style={styles.cardGloss}
          />
          <SettingRow
            icon="vibrate"
            label="Haptics & Vibration"
            value={prog.haptics !== false}
            onChange={toggleHaptics}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="volume-high"
            label="Sound Effects"
            value={prog.sound !== false}
            onChange={toggleSound}
          />
        </View>

        <SectionLabel text="Danger zone" />
        <Pressable onPress={handleReset} style={({ pressed }) => [pressed && styles.resetPressed]}>
          <LinearGradient
            colors={['#B23A2E', '#7C2620', '#4A150F']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={styles.resetBtn}
          >
            <View style={styles.resetShine} />
            <MaterialCommunityIcons name="trash-can-outline" size={20} color="#FFE9E4" />
            <Text style={styles.resetBtnTxt}>Reset All Progress</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </KitchenScene>
  );
}

function SectionLabel({ text }) {
  return (
    <View style={styles.sectionLabelRow}>
      <Text style={styles.sectionLabel}>{text}</Text>
      <View style={styles.sectionLine} />
    </View>
  );
}

function SettingRow({ icon, label, value, onChange }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <View style={styles.iconMedallion}>
          <LinearGradient
            colors={['#FFE7B0', '#D8A34E', '#8A5A24']}
            start={{ x: 0.25, y: 0.15 }}
            end={{ x: 0.9, y: 1 }}
            style={styles.iconFace}
          >
            <MaterialCommunityIcons name={icon} size={17} color="#2C1B0D" />
          </LinearGradient>
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: 'rgba(247,239,228,0.18)', true: theme.accent }}
        thumbColor="#FFF8F0"
        ios_backgroundColor="rgba(247,239,228,0.18)"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20 },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    marginTop: 10,
  },
  sectionLabel: {
    color: theme.copper,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,220,170,0.2)',
  },

  settingCard: {
    backgroundColor: 'rgba(58, 39, 22, 0.55)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.2)',
    overflow: 'hidden',
    marginBottom: 24,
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
    height: '32%',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
  },
  settingInfo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconMedallion: {
    width: 34,
    height: 34,
    borderRadius: 17,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  iconFace: {
    flex: 1,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  settingLabel: { color: theme.cream, fontSize: 16, fontWeight: '700' },
  divider: { height: 1, backgroundColor: 'rgba(255,220,170,0.14)', marginLeft: 66 },

  resetPressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,180,160,0.35)',
    padding: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  resetShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '46%',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  resetBtnTxt: { color: '#FFE9E4', fontSize: 16, fontWeight: '800' },
});
