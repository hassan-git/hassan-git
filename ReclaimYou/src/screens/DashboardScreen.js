import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { MOTIVATIONAL_MESSAGES, SUGGESTED_HOBBIES } from '../constants/hobbies';
import { useApp } from '../context/AppContext';
import SettingsModal from '../components/SettingsModal';

export default function DashboardScreen() {
  const { user, points, urgesResisted, selectedHobbies, customHobbies } = useApp();
  const [sobriety, setSobriety] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [message] = useState(
    MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)]
  );
  const [settingsVisible, setSettingsVisible] = useState(false);

  const updateSobriety = useCallback(() => {
    if (!user?.sobrietyDate) return;
    const start = new Date(user.sobrietyDate + 'T00:00:00');
    const now = new Date();
    const diff = now - start;

    if (diff < 0) {
      setSobriety({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    setSobriety({
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    });
  }, [user?.sobrietyDate]);

  useEffect(() => {
    updateSobriety();
    const interval = setInterval(updateSobriety, 1000);
    return () => clearInterval(interval);
  }, [updateSobriety]);

  function findHobbyEmoji(name) {
    const suggested = SUGGESTED_HOBBIES.find((h) => h.name === name);
    if (suggested) return suggested.emoji;
    const custom = customHobbies.find((h) => h.name === name);
    return custom ? custom.emoji : '\u2B50';
  }

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerIcon}>{'\u2637'}</Text>
          <Text style={styles.headerTitle}>ReclaimYou</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsBadgeText}>{points} pts</Text>
          </View>
          <TouchableOpacity onPress={() => setSettingsVisible(true)}>
            <Text style={styles.settingsIcon}>{'\u2699'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Greeting */}
        <Text style={styles.greeting}>Welcome back, {user?.name}</Text>
        <Text style={styles.recoveryLabel}>
          Recovering from: <Text style={styles.recoveryValue}>{user?.addiction}</Text>
        </Text>

        {/* Sobriety Card */}
        <View style={styles.sobrietyCard}>
          <Text style={styles.sobrietyDays}>{sobriety.days}</Text>
          <Text style={styles.sobrietyLabel}>DAYS SOBER</Text>

          <View style={styles.sobrietyDetails}>
            <View style={styles.detailItem}>
              <Text style={styles.detailValue}>{sobriety.hours}</Text>
              <Text style={styles.detailLabel}>HOURS</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailValue}>{pad(sobriety.minutes)}</Text>
              <Text style={styles.detailLabel}>MINUTES</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailValue}>{pad(sobriety.seconds)}</Text>
              <Text style={styles.detailLabel}>SECONDS</Text>
            </View>
          </View>

          <Text style={styles.sobrietyMessage}>{message}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{urgesResisted}</Text>
            <Text style={styles.statLabel}>Urges Resisted</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{selectedHobbies.length}</Text>
            <Text style={styles.statLabel}>Active Hobbies</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{points}</Text>
            <Text style={styles.statLabel}>Total Points</Text>
          </View>
        </View>

        {/* Hobby Preview */}
        <Text style={styles.sectionTitle}>Your Hobbies</Text>
        <View style={styles.hobbyChips}>
          {selectedHobbies.length === 0 ? (
            <View style={styles.hobbyChipEmpty}>
              <Text style={styles.hobbyChipEmptyText}>Pick hobbies from the Hobbies tab</Text>
            </View>
          ) : (
            selectedHobbies.map((name) => (
              <View key={name} style={styles.hobbyChip}>
                <Text style={styles.hobbyChipText}>
                  {findHobbyEmoji(name)} {name}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pointsBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: COLORS.primary,
  },
  pointsBadgeText: {
    color: '#fff',
    fontSize: 13,
    ...FONT.semibold,
  },
  settingsIcon: {
    fontSize: 22,
    color: COLORS.textMuted,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  greeting: {
    fontSize: 20,
    ...FONT.semibold,
    color: COLORS.text,
  },
  recoveryLabel: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 4,
  },
  recoveryValue: {
    ...FONT.bold,
    color: COLORS.text,
  },
  sobrietyCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  sobrietyDays: {
    fontSize: 64,
    ...FONT.extrabold,
    color: '#fff',
    lineHeight: 68,
    letterSpacing: -2,
  },
  sobrietyLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 3,
    marginTop: 4,
  },
  sobrietyDetails: {
    flexDirection: 'row',
    gap: 32,
    marginTop: 20,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailValue: {
    fontSize: 22,
    ...FONT.bold,
    color: '#fff',
  },
  detailLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1,
    marginTop: 2,
  },
  sobrietyMessage: {
    marginTop: 16,
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statValue: {
    fontSize: 22,
    ...FONT.bold,
    color: COLORS.accent,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    color: COLORS.textMuted,
    marginTop: 24,
    marginBottom: 12,
    ...FONT.medium,
  },
  hobbyChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hobbyChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hobbyChipText: {
    fontSize: 14,
    color: COLORS.text,
    ...FONT.medium,
  },
  hobbyChipEmpty: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  hobbyChipEmptyText: {
    fontSize: 14,
    color: COLORS.textDim,
    fontStyle: 'italic',
  },
});
