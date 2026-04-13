import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function LeaderboardScreen() {
  const { user, points, urgesResisted, friends, addFriend, removeFriend } = useApp();
  const [friendInput, setFriendInput] = useState('');

  function handleAddFriend() {
    const name = friendInput.trim();
    if (!name) return;
    if (user && name.toLowerCase() === user.name.toLowerCase()) return;
    if (friends.some((f) => f.name.toLowerCase() === name.toLowerCase())) return;
    addFriend(name);
    setFriendInput('');
  }

  function handleRemoveFriend(name) {
    Alert.alert('Remove Friend', `Remove ${name} from the leaderboard?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeFriend(name) },
    ]);
  }

  // Build sorted entries
  function getSobrietyDays() {
    if (!user?.sobrietyDate) return 0;
    const diff = new Date() - new Date(user.sobrietyDate + 'T00:00:00');
    return diff > 0 ? Math.floor(diff / 86400000) : 0;
  }

  const entries = [
    {
      name: user?.name || 'You',
      points,
      urges: urgesResisted,
      days: getSobrietyDays(),
      isMe: true,
    },
    ...friends.map((f) => ({ ...f, isMe: false })),
  ].sort((a, b) => b.points - a.points);

  function getRankColor(rank) {
    if (rank === 1) return COLORS.gold;
    if (rank === 2) return COLORS.silver;
    if (rank === 3) return COLORS.bronze;
    return COLORS.textMuted;
  }

  function getAvatarColor(index) {
    const colors = [COLORS.primary, COLORS.accent, COLORS.danger, COLORS.warning, COLORS.success];
    return colors[index % colors.length];
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerIcon}>{'\u2637'}</Text>
          <Text style={styles.headerTitle}>Leaderboard</Text>
        </View>
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsBadgeText}>{points} pts</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          Compete with friends to stay consistent. Add friends by name and track who's putting in the
          most work.
        </Text>

        {/* Add Friend */}
        <View style={styles.addBar}>
          <TextInput
            style={styles.addInput}
            placeholder="Friend's name"
            placeholderTextColor={COLORS.textDim}
            value={friendInput}
            onChangeText={setFriendInput}
            maxLength={20}
            returnKeyType="done"
            onSubmitEditing={handleAddFriend}
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAddFriend} activeOpacity={0.8}>
            <Text style={styles.addBtnText}>Add Friend</Text>
          </TouchableOpacity>
        </View>

        {/* Leaderboard Entries */}
        {entries.length <= 1 && friends.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              Add friends to start competing! The leaderboard tracks points, urges resisted, and
              sober days.
            </Text>
          </View>
        )}

        {entries.map((entry, index) => {
          const rank = index + 1;
          return (
            <View
              key={entry.name + (entry.isMe ? '-me' : '')}
              style={[
                styles.entry,
                entry.isMe && styles.entryMe,
                rank === 1 && styles.entryTop,
              ]}
            >
              <Text style={[styles.rank, { color: getRankColor(rank) }]}>{rank}</Text>
              <View style={[styles.avatar, { backgroundColor: getAvatarColor(index) }]}>
                <Text style={styles.avatarText}>{entry.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.info}>
                <View style={styles.nameRow}>
                  <Text style={styles.nameText}>{entry.name}</Text>
                  {entry.isMe && <Text style={styles.meTag}>(You)</Text>}
                </View>
                <Text style={styles.statsText}>
                  {entry.days} days {'\u00B7'} {entry.urges} urges resisted
                </Text>
              </View>
              <View style={styles.pointsCol}>
                <Text style={styles.pointsValue}>{entry.points}</Text>
                <Text style={styles.pointsLabel}>points</Text>
              </View>
              {!entry.isMe && (
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => handleRemoveFriend(entry.name)}
                >
                  <Text style={styles.removeBtnText}>{'\u00D7'}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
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
    paddingHorizontal: 16,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#fff',
    ...FONT.semibold,
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyText: {
    color: COLORS.textDim,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  entryMe: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(78, 205, 196, 0.05)',
  },
  entryTop: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255, 215, 0, 0.05)',
  },
  rank: {
    fontSize: 18,
    ...FONT.extrabold,
    minWidth: 28,
    textAlign: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    ...FONT.bold,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nameText: {
    fontSize: 15,
    ...FONT.semibold,
    color: COLORS.text,
  },
  meTag: {
    fontSize: 11,
    color: COLORS.accent,
    ...FONT.semibold,
  },
  statsText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  pointsCol: {
    alignItems: 'flex-end',
  },
  pointsValue: {
    fontSize: 18,
    ...FONT.bold,
    color: COLORS.accent,
  },
  pointsLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  removeBtn: {
    padding: 4,
    marginLeft: 4,
  },
  removeBtnText: {
    fontSize: 18,
    color: COLORS.textDim,
  },
});
