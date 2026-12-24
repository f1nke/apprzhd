import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Field from '../components/Field';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { RADIUS, SHADOW, SPACING } from '../constants/theme';
import { validateAuth } from '../utils/validation';

export default function AuthScreen() {
  const { registerUser, loginUser, setScreen, selectedTrain, users, colors } = useApp();
  const [mode, setMode] = useState(users.length > 0 ? 'login' : 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  function handleSubmit() {
    const nextErrors = validateAuth({ mode, name, email, password });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const result =
      mode === 'register'
        ? registerUser({ name, email, password })
        : loginUser({ email, password });

    if (!result.ok) {
      setErrors({ [result.field]: result.error });
    }
  }

  return (
    <View style={styles.flex}>
      <Header
        title={mode === 'login' ? 'Вход' : 'Регистрация'}
        onBack={() => setScreen(selectedTrain ? 'details' : 'home')}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text }]}>Личный кабинет</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {mode === 'login'
            ? 'Войдите в ранее зарегистрированный аккаунт.'
            : 'Создайте учебный аккаунт — данные сохраняются локально на устройстве.'}
        </Text>

        <View style={[styles.segmented, { backgroundColor: colors.segmentedBg }]}>
          <TouchableOpacity
            style={[
              styles.segBtn,
              mode === 'login' && { backgroundColor: colors.surface },
            ]}
            onPress={() => {
              setMode('login');
              setErrors({});
            }}
          >
            <Text
              style={[
                styles.segText,
                { color: mode === 'login' ? colors.text : colors.textSecondary },
              ]}
            >
              Вход
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.segBtn,
              mode === 'register' && { backgroundColor: colors.surface },
            ]}
            onPress={() => {
              setMode('register');
              setErrors({});
            }}
          >
            <Text
              style={[
                styles.segText,
                { color: mode === 'register' ? colors.text : colors.textSecondary },
              ]}
            >
              Регистрация
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          {mode === 'register' ? (
            <Field
              label="Имя"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Как к вам обращаться"
              error={errors.name}
            />
          ) : null}

          <Field
            label="Электронная почта"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="student@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />

          <Field
            label="Пароль"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
            placeholder="Минимум 4 символа"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password}
          />

          <Button
            title={mode === 'login' ? 'Войти' : 'Создать аккаунт'}
            onPress={handleSubmit}
            style={styles.submitBtn}
          />
        </View>

        {mode === 'login' && users.length === 0 ? (
          <View style={[styles.hintBox, { backgroundColor: colors.warningBg }]}>
            <Text style={[styles.hintText, { color: colors.warning }]}>
              На этом устройстве ещё нет зарегистрированных аккаунтов. Перейдите на вкладку «Регистрация».
            </Text>
          </View>
        ) : null}

        <Text style={[styles.note, { color: colors.textMuted }]}>
          Войти можно только с зарегистрированной почтой и верным паролем (данные хранятся локально в AsyncStorage).
        </Text>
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
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
    marginBottom: SPACING.lg,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  segText: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.card,
  },
  submitBtn: {
    marginTop: 4,
  },
  hintBox: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  hintText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
    textAlign: 'center',
  },
  note: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: SPACING.lg,
  },
});
