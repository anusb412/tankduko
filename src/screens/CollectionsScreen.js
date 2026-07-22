import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import KitchenScene from '../components/KitchenScene';
import TopBar from '../components/TopBar';
import { theme } from '../theme';

const categories = [
  { title: 'Recipe Library', subtitle: 'Saved dishes and favorites', icon: 'book-outline', color: '#2F9E6B' },
  { title: 'Pantry Vault', subtitle: 'Ingredient unlocks and upgrades', icon: 'basket-outline', color: '#F59E0B' },
  { title: 'Chef Milestones', subtitle: 'Achievements and streaks', icon: 'trophy-outline', color: '#8B5CF6' },
  { title: 'Kitchen Themes', subtitle: 'Boards and seasonal looks', icon: 'sparkles-outline', color: '#38BDF8' },
];

export default function CollectionsScreen({ onBack }) {
  return (
    <KitchenScene blur={5} intensity="soft">
      <TopBar title="COLLECTIONS" subtitle="Your kitchen archive" onBack={onBack} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <LinearGradient colors={['#2F9E6B', '#1F7A52']} style={StyleSheet.absoluteFill} />
          <View style={styles.heroInner}>
            <MaterialCommunityIcons name="archive" size={28} color="#FFF8F0" />
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>Chef’s Collection</Text>
              <Text style={styles.heroSubtitle}>Track recipes, pantry wins, and progress at a glance.</Text>
            </View>
          </View>
        </View>

        {categories.map((item) => (
          <Pressable key={item.title} style={styles.card}>
            <View style={[styles.iconWrap, { backgroundColor: `${item.color}22` }]}> 
              <Ionicons name={item.icon} size={20} color={item.color} />
            </View>
            <View style={styles.cardTextWrap}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.creamMuted} />
          </Pressable>
        ))}
      </ScrollView>
    </KitchenScene>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  heroCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.24)',
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  heroInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  heroTitle: { color: '#FFF8F0', fontSize: 18, fontWeight: '900' },
  heroSubtitle: { color: 'rgba(255,248,240,0.8)', fontSize: 12, marginTop: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,220,170,0.16)',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextWrap: { flex: 1 },
  cardTitle: { color: theme.cream, fontSize: 15, fontWeight: '800' },
  cardSubtitle: { color: theme.creamMuted, fontSize: 12, marginTop: 2 },
});
