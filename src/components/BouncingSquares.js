import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';

const SQUARE_COUNT = 8;
const MIN_DURATION = 3000;
const MAX_DURATION = 7000;

const Square = ({ width, height }) => {
  const animX = useRef(new Animated.Value(Math.random() * width)).current;
  const animY = useRef(new Animated.Value(Math.random() * height)).current;
  const animRot = useRef(new Animated.Value(Math.random() * 360)).current;
  const size = useRef(10 + Math.random() * 30).current;
  const opacity = useRef(0.1 + Math.random() * 0.3).current;

  useEffect(() => {
    let isActive = true;

    const move = () => {
      if (!isActive || width === 0 || height === 0) return;
      
      const nextX = Math.random() * (width - size);
      const nextY = Math.random() * (height - size);
      const nextRot = animRot._value + (Math.random() * 180 - 90); // Rotate a bit
      const duration = MIN_DURATION + Math.random() * (MAX_DURATION - MIN_DURATION);

      Animated.parallel([
        Animated.timing(animX, {
          toValue: nextX,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(animY, {
          toValue: nextY,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(animRot, {
          toValue: nextRot,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) move();
      });
    };

    move();

    return () => {
      isActive = false;
      animX.stopAnimation();
      animY.stopAnimation();
      animRot.stopAnimation();
    };
  }, [width, height]);

  const rotation = animRot.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.square,
        {
          width: size,
          height: size,
          opacity,
          transform: [
            { translateX: animX },
            { translateY: animY },
            { rotate: rotation }
          ],
        },
      ]}
    />
  );
};

export default function BouncingSquares() {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  return (
    <View 
      style={StyleSheet.absoluteFillObject} 
      pointerEvents="none"
      onLayout={(e) => {
        setDimensions({
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        });
      }}
    >
      {dimensions.width > 0 && Array.from({ length: SQUARE_COUNT }).map((_, i) => (
        <Square key={i} width={dimensions.width} height={dimensions.height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  square: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#FFF',
    borderRadius: 8, // slightly rounded squares
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)'
  }
});
