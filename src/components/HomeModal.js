import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

const { height: SCREEN_H } = Dimensions.get('window');

export default function HomeModal({ visible, title, subtitle, children, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <LinearGradient colors={['#F7E3B8', '#EBD0A2']} style={StyleSheet.absoluteFill} />
          <View style={styles.header}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={18} color="#3A2712" />
            </Pressable>
          </View>
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 6, 8, 0.68)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(58,39,18,0.18)',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTextWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: '#3A2712',
    fontSize: 18,
    fontWeight: '900',
  },
  subtitle: {
    color: '#6D4A26',
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(58,39,18,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentScroll: {
    maxHeight: SCREEN_H * 0.62,
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    gap: 10,
  },
});
