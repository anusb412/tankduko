import React from 'react';
import { View } from 'react-native';

/** Cream chef toque — reads as a placed piece on pastel cells. */
export default function ChefHatIcon({ color = '#FFF8F0', size = 32, dim = false }) {
  const s = size;
  const band = 'rgba(26, 18, 11, 0.35)';

  return (
    <View
      style={{
        width: s,
        height: s,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: dim ? 0.4 : 1,
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: s * 0.05,
          width: s * 0.58,
          height: s * 0.44,
          borderRadius: s * 0.29,
          backgroundColor: color,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.35)',
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: 3,
          shadowOffset: { width: 0, height: 2 },
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: s * 0.2,
          width: s * 0.7,
          height: s * 0.16,
          borderRadius: s * 0.04,
          backgroundColor: color,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.25)',
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: s * 0.17,
          width: s * 0.7,
          height: s * 0.05,
          backgroundColor: band,
          borderRadius: s * 0.02,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: s * 0.1,
          width: s * 0.66,
          height: s * 0.1,
          borderRadius: s * 0.03,
          backgroundColor: color,
        }}
      />
    </View>
  );
}
