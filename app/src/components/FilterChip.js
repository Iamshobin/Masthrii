import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function FilterChip({
  label,
  selected = false,
  onPress,
  style,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        selected ? styles.chipSelected : styles.chipDefault,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Text
        style={[
          styles.text,
          selected ? styles.textSelected : styles.textDefault,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  chipDefault: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D0D5DD',
  },
  chipSelected: {
    backgroundColor: '#EEF4FF',
    borderColor: '#2864DF',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  textDefault: {
    color: '#475467',
  },
  textSelected: {
    color: '#2864DF',
  },
});