import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';
import Button from './Button';

export default function EmptyState({ icon = '🚆', title, message, actionTitle, onAction }) {
  const { colors } = useApp();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.borderLight },
      ]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text> : null}
      {actionTitle && onAction ? (
        <Button title={actionTitle} onPress={onAction} style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.xxl,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    marginTop: SPACING.lg,
    borderWidth: 1,
  },
  icon: {
    fontSize: 34,
    marginBottom: SPACING.sm,
  },
  title: {
    fontWeight: '800',
    fontSize: 17,
    marginBottom: 6,
    textAlign: 'center',
  },
  message: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  button: {
    marginTop: SPACING.lg,
    alignSelf: 'stretch',
  },
});
