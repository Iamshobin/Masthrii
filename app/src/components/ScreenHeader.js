import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightIcon,
  onRightPress,
}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={[styles.iconButton, !onBack && styles.hidden]}
        onPress={onBack}
        disabled={!onBack}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={23} color="#171B20" />
      </TouchableOpacity>

      <View style={styles.center}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={[styles.iconButton, !rightIcon && styles.hidden]}
        onPress={onRightPress}
        disabled={!rightIcon || !onRightPress}
        activeOpacity={0.7}
      >
        {rightIcon ? (
          <Ionicons name={rightIcon} size={23} color="#171B20" />
        ) : null}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E8EB',
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: {
    opacity: 0,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#171B20',
  },
  subtitle: {
    fontSize: 12,
    color: '#626A73',
    marginTop: 2,
  },
});