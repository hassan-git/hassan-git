import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function SettingsModal({ visible, onClose }) {
  const { user, setUser, resetAll } = useApp();
  const [name, setName] = useState('');
  const [addiction, setAddiction] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    if (visible && user) {
      setName(user.name || '');
      setAddiction(user.addiction || '');
      setDate(user.sobrietyDate || '');
    }
  }, [visible, user]);

  function handleDateChange(text) {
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
  }

  function handleSave() {
    const trimName = name.trim();
    const trimAddiction = addiction.trim();
    if (!trimName || !trimAddiction || date.length !== 10) return;

    setUser({
      name: trimName,
      addiction: trimAddiction,
      sobrietyDate: date,
    });
    onClose();
  }

  function handleReset() {
    Alert.alert(
      'Reset All Data',
      'Are you sure you want to reset ALL data? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAll();
            onClose();
          },
        },
      ]
    );
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Settings</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeBtn}>{'\u00D7'}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <View style={styles.formGroup}>
                <Text style={styles.label}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  maxLength={30}
                  placeholderTextColor={COLORS.textDim}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Recovering from</Text>
                <TextInput
                  style={styles.input}
                  value={addiction}
                  onChangeText={setAddiction}
                  maxLength={50}
                  placeholderTextColor={COLORS.textDim}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Sobriety start date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={date}
                  onChangeText={handleDateChange}
                  keyboardType="number-pad"
                  maxLength={10}
                  placeholderTextColor={COLORS.textDim}
                />
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.resetBtn} onPress={handleReset} activeOpacity={0.8}>
                <Text style={styles.resetBtnText}>Reset All Data</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  keyboardView: {
    width: '100%',
    maxWidth: 400,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    ...FONT.bold,
    color: COLORS.text,
  },
  closeBtn: {
    fontSize: 28,
    color: COLORS.textMuted,
    paddingHorizontal: 4,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    ...FONT.medium,
    marginBottom: 6,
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
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    ...FONT.semibold,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 20,
  },
  resetBtn: {
    backgroundColor: COLORS.danger,
    paddingVertical: 14,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  resetBtnText: {
    color: '#fff',
    fontSize: 16,
    ...FONT.semibold,
  },
});
