import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function OnboardingScreen() {
  const { setUser } = useApp();
  const [name, setName] = useState('');
  const [addiction, setAddiction] = useState('');
  const [date, setDate] = useState('');
  const [dateError, setDateError] = useState('');

  function handleDateChange(text) {
    // Auto-format: add dashes as user types
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);

    let formatted = '';
    if (cleaned.length > 4) {
      formatted = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
      if (cleaned.length > 6) {
        formatted = cleaned.slice(0, 4) + '-' + cleaned.slice(4, 6) + '-' + cleaned.slice(6);
      }
    } else {
      formatted = cleaned;
    }

    setDate(formatted);
    setDateError('');
  }

  function validateDate(dateStr) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) return false;
    const parsed = new Date(dateStr + 'T00:00:00');
    if (isNaN(parsed.getTime())) return false;
    if (parsed > new Date()) return false;
    return true;
  }

  function handleSubmit() {
    const trimName = name.trim();
    const trimAddiction = addiction.trim();

    if (!trimName || !trimAddiction || !date) return;

    if (!validateDate(date)) {
      setDateError('Enter a valid date (YYYY-MM-DD) that is not in the future');
      return;
    }

    setUser({
      name: trimName,
      addiction: trimAddiction,
      sobrietyDate: date,
    });
  }

  const canSubmit = name.trim() && addiction.trim() && date.length === 10;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>{'\u2637'}</Text>
            <Text style={styles.logoText}>ReclaimYou</Text>
            <Text style={styles.tagline}>Your journey to a better you starts here.</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>What should we call you?</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor={COLORS.textDim}
                value={name}
                onChangeText={setName}
                maxLength={30}
                returnKeyType="next"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>What are you recovering from?</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Smoking, Alcohol, Gaming..."
                placeholderTextColor={COLORS.textDim}
                value={addiction}
                onChangeText={setAddiction}
                maxLength={50}
                returnKeyType="next"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>When did your sobriety journey begin?</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textDim}
                value={date}
                onChangeText={handleDateChange}
                keyboardType="number-pad"
                maxLength={10}
                returnKeyType="done"
              />
              {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={!canSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.submitBtnText}>Begin My Journey</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoIcon: {
    fontSize: 56,
    marginBottom: 12,
    opacity: 0.9,
  },
  logoText: {
    fontSize: 36,
    ...FONT.bold,
    color: COLORS.primaryLight,
  },
  tagline: {
    fontSize: 16,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  form: {
    gap: 20,
  },
  formGroup: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    color: COLORS.textMuted,
    ...FONT.medium,
  },
  input: {
    padding: 14,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    color: COLORS.text,
    fontSize: 16,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 4,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 17,
    ...FONT.semibold,
  },
});
