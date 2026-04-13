import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { SUGGESTED_HOBBIES } from '../constants/hobbies';
import { useApp } from '../context/AppContext';

function HobbyCard({ name, emoji, isSelected, isCustom, onToggle, onRemove }) {
  return (
    <TouchableOpacity
      style={[styles.hobbyCard, isSelected && styles.hobbyCardSelected]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      {isCustom && (
        <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
          <Text style={styles.removeBtnText}>{'\u00D7'}</Text>
        </TouchableOpacity>
      )}
      <Text style={styles.hobbyEmoji}>{emoji}</Text>
      <Text style={styles.hobbyName}>{name}</Text>
      <Text style={styles.hobbyXp}>{isSelected ? 'Active' : 'Tap to add'}</Text>
      <View style={[styles.hobbyCheck, isSelected && styles.hobbyCheckSelected]}>
        {isSelected && <Text style={styles.hobbyCheckIcon}>{'\u2713'}</Text>}
      </View>
    </TouchableOpacity>
  );
}

export default function HobbiesScreen() {
  const {
    points,
    selectedHobbies,
    customHobbies,
    toggleHobby,
    addCustomHobby,
    removeCustomHobby,
  } = useApp();
  const [customInput, setCustomInput] = useState('');

  function handleAddCustom() {
    const trimmed = customInput.trim();
    if (!trimmed) return;

    // Check for duplicates across suggested and custom
    const allNames = [
      ...SUGGESTED_HOBBIES.map((h) => h.name.toLowerCase()),
      ...customHobbies.map((h) => h.name.toLowerCase()),
    ];
    if (allNames.includes(trimmed.toLowerCase())) return;

    addCustomHobby(trimmed);
    setCustomInput('');
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerIcon}>{'\u2637'}</Text>
          <Text style={styles.headerTitle}>Hobbies</Text>
        </View>
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsBadgeText}>{points} pts</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          Pick hobbies to replace old habits. Each hobby you engage in earns points and builds your
          new identity.
        </Text>

        {/* Add Custom Hobby */}
        <View style={styles.addBar}>
          <TextInput
            style={styles.addInput}
            placeholder="Add your own hobby..."
            placeholderTextColor={COLORS.textDim}
            value={customInput}
            onChangeText={setCustomInput}
            maxLength={40}
            returnKeyType="done"
            onSubmitEditing={handleAddCustom}
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAddCustom} activeOpacity={0.8}>
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {/* Suggested Hobbies */}
        <Text style={styles.sectionTitle}>Suggested Hobbies</Text>
        <View style={styles.hobbyGrid}>
          {SUGGESTED_HOBBIES.map((hobby) => (
            <HobbyCard
              key={hobby.name}
              name={hobby.name}
              emoji={hobby.emoji}
              isSelected={selectedHobbies.includes(hobby.name)}
              isCustom={false}
              onToggle={() => toggleHobby(hobby.name)}
            />
          ))}
        </View>

        {/* Custom Hobbies */}
        <Text style={styles.sectionTitle}>Your Hobbies</Text>
        {customHobbies.length === 0 ? (
          <Text style={styles.emptyText}>Add your own hobbies above!</Text>
        ) : (
          <View style={styles.hobbyGrid}>
            {customHobbies.map((hobby) => (
              <HobbyCard
                key={hobby.name}
                name={hobby.name}
                emoji={hobby.emoji}
                isSelected={selectedHobbies.includes(hobby.name)}
                isCustom
                onToggle={() => toggleHobby(hobby.name)}
                onRemove={() => removeCustomHobby(hobby.name)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIcon: {
    fontSize: 22,
  },
  headerTitle: {
    fontSize: 18,
    ...FONT.bold,
    color: COLORS.text,
  },
  pointsBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
  },
  pointsBadgeText: {
    color: '#fff',
    fontSize: 13,
    ...FONT.semibold,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  intro: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 20,
  },
  addBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  addInput: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    color: COLORS.text,
    fontSize: 15,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#fff',
    ...FONT.semibold,
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    marginBottom: 12,
    ...FONT.medium,
  },
  hobbyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  hobbyCard: {
    width: '47%',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 16,
    alignItems: 'center',
  },
  hobbyCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(78, 205, 196, 0.08)',
  },
  hobbyEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  hobbyName: {
    fontSize: 14,
    ...FONT.semibold,
    color: COLORS.text,
    textAlign: 'center',
  },
  hobbyXp: {
    fontSize: 12,
    color: COLORS.accent,
    marginTop: 4,
  },
  hobbyCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hobbyCheckSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  hobbyCheckIcon: {
    fontSize: 12,
    color: COLORS.bg,
    ...FONT.bold,
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    left: 8,
    padding: 4,
    zIndex: 1,
  },
  removeBtnText: {
    fontSize: 18,
    color: COLORS.textDim,
  },
  emptyText: {
    color: COLORS.textDim,
    fontSize: 14,
    fontStyle: 'italic',
  },
});
