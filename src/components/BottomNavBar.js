import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';

function NavSegment({ icon, title, subtitle, onPress, badge }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.segment, pressed && styles.segmentPressed]}
    >
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={icon} size={20} color={theme.gold} />
        {badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Pressable>
  );
}

export default function BottomNavBar({ items }) {
  return (
    <LinearGradient colors={['#5A3D22', '#33220F']} style={styles.bar}>
      <View style={styles.innerBorder} pointerEvents="none" />
      {items.map((item, i) => (
        <React.Fragment key={item.title}>
          <NavSegment {...item} />
          {i < items.length - 1 ? <View style={styles.divider} /> : null}
        </React.Fragment>
      ))}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 24,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.22)',
    ...theme.shadow.medium,
  },
  innerBorder: {
    position: 'absolute',
    top: 2,
    left: 2,
    right: 2,
    bottom: 2,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  segmentPressed: {
    opacity: 0.75,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: '#E53935',
    borderWidth: 1.5,
    borderColor: '#2C1B0D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
  },
  title: {
    color: theme.parchment,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: 'rgba(243,227,195,0.6)',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  divider: {
    width: 1,
    marginVertical: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
});
