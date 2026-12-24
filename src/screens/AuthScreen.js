import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Field from '../components/Field';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { validateAuth } from '../utils/validation';

export default function AuthScreen() {
  const { signIn, setScreen, selectedTrain } = useApp();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  function handleSubmit() {
    const nextErrors = validateAuth({ mode, name, email, password });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    signIn({ name, email });
  }

  return (
    <View style={styles.flex}>
      <Header
        title={mode === 'login' ? 'Вход' : 'Регистрация'}
        onBack={() => setScreen(selectedTrain ? 'details' : 'home')}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Личный кабинет</Text>
        <Text style={styles.subtitle}>
          Войдите или создайте учебный аккаунт — данные сохраняются локально на устройстве.
        </Text>

        <View style={styles.segmented}>
          <TouchableOpacity
            style={[styles.segBtn, mode === 'login' && styles.segBtnActive]}
            onPress={() => {
              setMode('login');
              setErrors({});
            }}
          >
            <Text style={[styles.segText, mode === 'login' && styles.segTextActive]}>
              Вход
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, mode === 'register' && styles.segBtnActive]}
            onPress={() => {
              setMode('register');
              setErrors({});
            }}
          >
            <Text style={[styles.segText, mode === 'register' && styles.segTextActive]}>
              Регистрация
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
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

        <Text style={styles.note}>
          Это демонстрационная авторизация без отправки данных на сервер и проверки почты.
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
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 6,
    lineHeight: 19,
    marginBottom: SPACING.lg,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.border,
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
  segBtnActive: {
    backgroundColor: COLORS.white,
  },
  segText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segTextActive: {
    color: COLORS.text,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.card,
  },
  submitBtn: {
    marginTop: 4,
  },
  note: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: SPACING.lg,
  },
});
