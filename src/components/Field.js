import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

export default function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
  autoCapitalize = 'sentences',
  error,
  hint,
  style,
}) {
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputBox, error && styles.inputBoxError]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry ? hidden : false}
          autoCapitalize={autoCapitalize}
        />
        {secureTextEntry ? (
          <TouchableOpacity onPress={() => setHidden((prev) => !prev)} style={styles.toggle}>
            <Text style={styles.toggleText}>{hidden ? 'Показать' : 'Скрыть'}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: SPACING.md,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: 13,
  },
  inputBoxError: {
    borderColor: COLORS.danger,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  toggle: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
  toggleText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  error: {
    color: COLORS.danger,
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
});
