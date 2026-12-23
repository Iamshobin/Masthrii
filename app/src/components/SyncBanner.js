import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SyncBanner({
  message,
  icon = 'shield-checkmark-outline',
}) {
  if (!message) return null;

  return (
    <View style={styles.banner}>
      <Ionicons name={icon} size={18} color="#2864DF" />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF4FF',
    borderColor: '#C7DAFF',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E3A8A',
    flex: 1,
  },
});