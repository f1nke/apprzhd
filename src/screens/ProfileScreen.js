import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Field from '../components/Field';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { formatPrice } from '../utils/format';

export default function ProfileScreen() {
  const {
    user,
    myTickets,
    activeTicketsCount,
    favorites,
    runSearch,
    query,
    updateUserName,
    logout,
    resetAllData,
    setScreen,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(user?.name || '');

  const totalSpent = useMemo(
    () =>
      myTickets
        .filter((t) => t.status !== 'cancelled')
        .reduce((sum, t) => sum + (Number(t.total) || 0), 0),
    [myTickets]
  );

  function saveName() {
    if (nameDraft.trim().length < 2) {
      Alert.alert('Ошибка', 'Имя должно содержать минимум 2 символа.');
      return;
    }
    updateUserName(nameDraft);
    setEditing(false);
  }

  function confirmReset() {
    Alert.alert(
      'Сброс данных',
      'Удалить сохранённый профиль, все билеты, избранное и историю поиска?',
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Очистить', style: 'destructive', onPress: resetAllData },
      ]
    );
  }

  return (
    <View style={styles.flex}>
      <Header title="Профиль" onBack={() => setScreen('home')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.name || 'П').slice(0, 1).toUpperCase()}
            </Text>
          </View>

          {editing ? (
            <View style={styles.editBlock}>
              <Field
                label="Новое имя"
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Введите имя"
              />
              <View style={styles.editActions}>
                <Button title="Сохранить" onPress={saveName} style={styles.flex} />
                <Button
                  title="Отмена"
                  variant="outline"
                  onPress={() => {
                    setNameDraft(user?.name || '');
                    setEditing(false);
                  }}
                  style={styles.flex}
                />
              </View>
            </View>
          ) : (
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
              <TouchableOpacity
                style={styles.editLink}
                onPress={() => {
                  setNameDraft(user?.name || '');
                  setEditing(true);
                }}
              >
                <Text style={styles.editLinkText}>Изменить имя</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{activeTicketsCount}</Text>
            <Text style={styles.statLabel}>Активных билетов</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{myTickets.length}</Text>
            <Text style={styles.statLabel}>Всего заказов</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Сумма активных заказов</Text>
            <Text style={styles.sumValue}>{formatPrice(totalSpent)}</Text>
          </View>
        </View>

        {favorites.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Избранные маршруты</Text>
            {favorites.map((fav) => (
              <TouchableOpacity
                key={fav.key}
                style={styles.favRow}
                onPress={() => runSearch({ from: fav.from, to: fav.to, date: query.date })}
              >
                <Text style={styles.favText}>
                  ★ {fav.from} — {fav.to}
                </Text>
                <Text style={styles.favGo}>Найти ›</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <Button
          title="Мои билеты"
          onPress={() => setScreen('tickets')}
          style={styles.btnGap}
        />
        <Button
          title="Выйти из аккаунта"
          variant="secondary"
          onPress={logout}
          style={styles.btnGap}
        />
        <Button
          title="Сбросить все демо-данные"
          variant="danger"
          onPress={confirmReset}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: SPACING.xl,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOW.card,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: '900',
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  userEmail: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  editLink: {
    marginTop: SPACING.sm,
  },
  editLinkText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  editBlock: {
    marginTop: SPACING.xs,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.card,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  sumRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sumLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  sumValue: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  favRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  favText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  favGo: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  btnGap: {
    marginBottom: SPACING.sm,
  },
});
