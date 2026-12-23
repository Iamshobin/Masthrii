import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function AvatarBadge({
  name,
  size = 43,
  backgroundColor = '#647D93',
  onPress,
}) {
  const initials = name
    ? String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
    : '';

  const content = initials ? (
    <Text style={[styles.initials, { fontSize: Math.round(size * 0.38) }]}>
      {initials}
    </Text>
  ) : (
    <Ionicons name="person" size={Math.round(size * 0.54)} color="#FFFFFF" />
  );

  const circleStyle = [
    styles.avatar,
    { width: size, height: size, borderRadius: size / 2, backgroundColor },
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={circleStyle}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={circleStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});