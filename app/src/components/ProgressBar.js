import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function ProgressBar({
  progress = 0,
  color = '#36A875',
  trackColor = '#E4E6E9',
  height = 10,
}) {
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));

  return (
    <View style={[styles.track, { backgroundColor: trackColor, height }]}>
      <View
        style={[
          styles.fill,
          { width: `${clamped}%`, backgroundColor: color },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 10,
  },
});