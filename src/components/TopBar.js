import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

export default function TopBar({ title, subtitle, onBack, right }) {
  return (
    <View style={styles.topBar}>
      <Pressable onPress={onBack} style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}>
        <LinearGradient
          colors={['#6E4626', '#4A2F18', '#2A1B10']}
          start={{ x: 0.2, y: 0.1 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.backFace}
        >
          <View style={styles.backShine} />
          <Ionicons name="chevron-back" size={20} color={theme.gold} />
        </LinearGradient>
      </Pressable>

      <View style={styles.titleWrap}>
        <View style={styles.titlePlaque}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <View style={styles.titleRule} />
        </View>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
      </View>

      <View style={styles.rightWrap}>{right ? right() : <View style={{ width: 42 }} />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,220,170,0.14)',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
  },
  backBtnPressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
  backFace: {
    flex: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.3)',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  backShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '46%',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  titleWrap: { flex: 1, alignItems: 'center' },
  titlePlaque: { alignItems: 'center' },
  title: {
    color: theme.cream,
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.3,
    textShadowColor: 'rgba(14,10,7,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  titleRule: {
    marginTop: 5,
    width: 30,
    height: 2,
    borderRadius: 1,
    backgroundColor: theme.copper,
  },
  sub: { color: theme.creamMuted, fontSize: 12, marginTop: 4 },
  rightWrap: { width: 42, alignItems: 'flex-end' },
});
