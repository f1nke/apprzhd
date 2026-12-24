import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import ConfirmModal from '../components/ConfirmModal';
import Field from '../components/Field';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { RADIUS, SHADOW, SPACING } from '../constants/theme';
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
    colors,
    isDark,
    toggleTheme,
    yandexApiKey,
    useLiveApi,
    saveYandexSettings,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  const [apiKeyDraft, setApiKeyDraft] = useState(yandexApiKey);
  const [apiSavedNotice, setApiSavedNotice] = useState('');

  const totalSpent = useMemo(
    () =>
      myTickets
        .filter((t) => t.status !== 'cancelled')
        .reduce((sum, t) => sum + (Number(t.total) || 0), 0),
    [myTickets]
  );

  function saveName() {
    if (nameDraft.trim().length < 2) {
      setNameError('Имя должно содержать минимум 2 символа.');
      return;
    }
    setNameError('');
    updateUserName(nameDraft);
    setEditing(false);
  }

  function handleSaveApiKey() {
    saveYandexSettings({ apiKey: apiKeyDraft, enabled: useLiveApi });
    setApiSavedNotice(
      apiKeyDraft.trim()
        ? 'API-ключ сохранён локально на устройстве.'
        : 'API-ключ удалён. Используется демо-база.'
    );
  }

  return (
    <View style={styles.flex}>
      <Header title="Профиль" onBack={() => setScreen('home')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.white }]}>
              {(user?.name || 'П').slice(0, 1).toUpperCase()}
            </Text>
          </View>

          {editing ? (
            <View style={styles.editBlock}>
              <Field
                label="Новое имя"
                value={nameDraft}
                onChangeText={(text) => {
                  setNameDraft(text);
                  if (nameError) setNameError('');
                }}
                placeholder="Введите имя"
                error={nameError}
              />
              <View style={styles.editActions}>
                <Button title="Сохранить" onPress={saveName} style={styles.flex} />
                <Button
                  title="Отмена"
                  variant="outline"
                  onPress={() => {
                    setNameDraft(user?.name || '');
                    setNameError('');
                    setEditing(false);
                  }}
                  style={styles.flex}
                />
              </View>
            </View>
          ) : (
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.text }]}>{user?.name}</Text>
              <Text style={[styles.userEmail, { color: colors.textMuted }]}>{user?.email}</Text>
              <TouchableOpacity
                style={styles.editLink}
                onPress={() => {
                  setNameDraft(user?.name || '');
                  setEditing(true);
                }}
              >
                <Text style={[styles.editLinkText, { color: colors.primary }]}>
                  Изменить имя
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={[styles.card, styles.themeRow, { backgroundColor: colors.surface }]}>
          <View>
            <Text style={[styles.themeTitle, { color: colors.text }]}>Тёмная тема</Text>
            <Text style={[styles.themeSub, { color: colors.textMuted }]}>
              {isDark ? 'Включена тёмная палитра' : 'Включена светлая палитра'}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.apiHeader}>
            <View style={styles.flex}>
              <Text style={[styles.themeTitle, { color: colors.text }]}>
                Яндекс Расписания API
              </Text>
              <Text style={[styles.themeSub, { color: colors.textMuted }]}>
                {yandexApiKey.trim() && useLiveApi
                  ? 'Подключено живое расписание'
                  : 'Сейчас используется демо-база'}
              </Text>
            </View>
            <Switch
              value={useLiveApi}
              onValueChange={(next) =>
                saveYandexSettings({ apiKey: apiKeyDraft, enabled: next })
              }
              trackColor={{ false: colors.border, true: colors.success }}
              thumbColor={colors.white}
            />
          </View>

          <Field
            label="API-ключ (хранится только локально)"
            value={apiKeyDraft}
            onChangeText={(text) => {
              setApiKeyDraft(text);
              if (apiSavedNotice) setApiSavedNotice('');
            }}
            placeholder="Вставьте ключ Яндекс Расписаний"
            secureTextEntry
            autoCapitalize="none"
            hint="Не публикуйте ключ в GitHub — вводится прямо в приложении."
            style={styles.apiField}
          />

          {apiSavedNotice ? (
            <Text style={[styles.apiSaved, { color: colors.success }]}>{apiSavedNotice}</Text>
          ) : null}

          <Button
            title="Сохранить ключ"
            variant="secondary"
            onPress={handleSaveApiKey}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {activeTicketsCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Активных билетов
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{myTickets.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Всего заказов</Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.sumRow}>
            <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>
              Сумма активных заказов
            </Text>
            <Text style={[styles.sumValue, { color: colors.text }]}>
              {formatPrice(totalSpent)}
            </Text>
          </View>
        </View>

        {favorites.length > 0 ? (
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Избранные маршруты
            </Text>
            {favorites.map((fav) => (
              <TouchableOpacity
                key={fav.key}
                style={[styles.favRow, { borderTopColor: colors.borderLight }]}
                onPress={() => runSearch({ from: fav.from, to: fav.to, date: query.date })}
              >
                <Text style={[styles.favText, { color: colors.text }]}>
                  ★ {fav.from} — {fav.to}
                </Text>
                <Text style={[styles.favGo, { color: colors.primary }]}>Найти ›</Text>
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
          onPress={() => setShowResetModal(true)}
        />
      </ScrollView>

      <ConfirmModal
        visible={showResetModal}
        title="Сброс данных"
        message="Удалить все зарегистрированные аккаунты, билеты, избранное, историю поиска и API-ключ?"
        confirmTitle="Очистить"
        cancelTitle="Отмена"
        confirmVariant="danger"
        onConfirm={() => {
          setShowResetModal(false);
          setApiKeyDraft('');
          resetAllData();
        }}
        onCancel={() => setShowResetModal(false)}
      />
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
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOW.card,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '900',
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
  },
  userEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  editLink: {
    marginTop: SPACING.sm,
  },
  editLinkText: {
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
  themeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  themeSub: {
    fontSize: 12,
    marginTop: 2,
  },
  apiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  apiField: {
    marginBottom: SPACING.sm,
  },
  apiSaved: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.card,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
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
    fontWeight: '600',
  },
  sumValue: {
    fontSize: 17,
    fontWeight: '900',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  favRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  favText: {
    fontSize: 13,
    fontWeight: '700',
  },
  favGo: {
    fontSize: 12,
    fontWeight: '700',
  },
  btnGap: {
    marginBottom: SPACING.sm,
  },
});
