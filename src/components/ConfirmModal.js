import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SHADOW, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';
import Button from './Button';

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmTitle = 'Подтвердить',
  cancelTitle = 'Отмена',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
}) {
  const { colors } = useApp();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {message ? (
            <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
          ) : null}
          <View style={styles.actions}>
            <Button
              title={cancelTitle}
              variant="outline"
              onPress={onCancel}
              style={styles.btn}
            />
            <Button
              title={confirmTitle}
              variant={confirmVariant}
              onPress={onConfirm}
              style={styles.btn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    ...SHADOW.raised,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: SPACING.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
  },
});
