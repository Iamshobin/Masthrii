import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function PrimaryButton({
  title,
  onPress,
  icon,
  loading = false,
  disabled = false,
  style,
  variant = 'primary', // 'primary' | 'danger' | 'outline'
}) {
  const isDisabled = disabled || loading;

  const containerVariant =
    variant === 'danger'
      ? styles.danger
      : variant === 'outline'
      ? styles.outline
      : styles.primary;

  const textColor = variant === 'outline' ? '#2864DF' : '#FFFFFF';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        containerVariant,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.82}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {icon ? (
            <Ionicons name={icon} size={18} color={textColor} />
          ) : null}
          <Text style={[styles.text, { color: textColor }]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  primary: {
    backgroundColor: '#2864DF',
  },
  danger: {
    backgroundColor: '#D34A4A',
  },
  outline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#2864DF',
  },
  disabled: {
    opacity: 0.55,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
  },
});