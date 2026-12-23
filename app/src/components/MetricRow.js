import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MetricRow({
  label,
  value,
  valueColor = '#171B20',
  showDivider = true,
}) {
  return (
    <View style={[styles.row, showDivider && styles.divider]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E8EB',
  },
  label: {
    fontSize: 14,
    color: '#626A73',
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
  },
});