import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  leftIcon,
  rightElement,
  multiline = false,
  secureTextEntry = false,
  keyboardType = 'default',
  style,
  inputStyle,
  ...rest
}) {
  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputWrap,
          multiline && styles.multilineWrap,
          error ? styles.inputError : null,
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color="#68717A"
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          style={[
            styles.input,
            multiline && styles.multilineInput,
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8A9097"
          multiline={multiline}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          {...rest}
        />

        {rightElement ? rightElement : null}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#171B20',
    marginBottom: 6,
  },
  inputWrap: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9CDD1',
    borderRadius: 9,
    paddingHorizontal: 12,
  },
  multilineWrap: {
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  inputError: {
    borderColor: '#D34A4A',
  },
  leftIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#171B20',
    paddingVertical: 8,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    color: '#D34A4A',
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: '#68717A',
    marginTop: 4,
  },
});