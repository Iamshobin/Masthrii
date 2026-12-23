import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function KpiCard({
  value,
  label,
  icon,
  tone = 'green', // 'green' | 'yellow' | 'red' | 'blue'
}) {
  const palette = TONES[tone] || TONES.green;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <View style={styles.top}>
        <Text style={[styles.value, { color: palette.text }]}>{value}</Text>
        {icon ? (
          <Ionicons name={icon} size={21} color={palette.icon} />
        ) : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const TONES = {
  green: { bg: '#F0FAF4', border: '#B9DDC8', text: '#25865C', icon: '#36A875' },
  yellow: { bg: '#FFF9E9', border: '#EBD99D', text: '#A77A17', icon: '#D6A020' },
  red: { bg: '#FFF0F0', border: '#E8C2C2', text: '#C33E3E', icon: '#D34A4A' },
  blue: { bg: '#EEF4FF', border: '#C7DAFF', text: '#1E3A8A', icon: '#2864DF' },
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    height: 82,
    borderRadius: 11,
    borderWidth: 1,
    padding: 11,
    justifyContent: 'space-between',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  value: {
    fontSize: 25,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    color: '#20252B',
  },
});