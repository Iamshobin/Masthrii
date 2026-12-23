import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function StatusBadge({
  status = 'On Track',
  slipDays = 0,
  color = '#36A875',
  background = '#E4F7ED',
}) {
  const label = slipDays > 0 ? `${status} — ${slipDays}d slip` : status;

  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 15,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  text: {
    fontSize: 11,
    fontWeight: '500',
  },
});