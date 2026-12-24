import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';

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
  const { colors } = useApp();
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text> : null}
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.inputBg,
            borderColor: error ? colors.danger : colors.border,
          },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text }]}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry ? hidden : false}
          autoCapitalize={autoCapitalize}
        />
        {secureTextEntry ? (
          <TouchableOpacity onPress={() => setHidden((prev) => !prev)} style={styles.toggle}>
            <Text style={[styles.toggleText, { color: colors.primary }]}>
              {hidden ? 'Показать' : 'Скрыть'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : hint ? (
        <Text style={[styles.hint, { color: colors.textMuted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  toggle: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  error: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
  hint: {
    fontSize: 11,
    marginTop: 4,
  },
});
