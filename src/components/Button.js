import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}) {
  const { colors } = useApp();

  const variantBg =
    variant === 'secondary'
      ? colors.primaryLight
      : variant === 'danger'
        ? colors.dangerBg
        : variant === 'outline'
          ? colors.surface
          : colors.primary;

  const variantText =
    variant === 'secondary'
      ? colors.primary
      : variant === 'danger'
        ? colors.danger
        : variant === 'outline'
          ? colors.text
          : colors.white;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.base,
        { backgroundColor: variantBg },
        variant === 'outline' && { borderWidth: 1, borderColor: colors.border },
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.text, { color: variantText }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  text: {
    fontWeight: '800',
    fontSize: 15,
  },
});
