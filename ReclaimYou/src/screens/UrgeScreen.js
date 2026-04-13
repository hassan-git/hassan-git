import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, FONT } from '../constants/theme';
import { URGE_MESSAGES, SUGGESTED_HOBBIES } from '../constants/hobbies';
import { useApp } from '../context/AppContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const CIRCUMFERENCE = 2 * Math.PI * 90;

export default function UrgeScreen() {
  const {
    points,
    timerMinutes,
    setTimerMinutes,
    selectedHobbies,
    customHobbies,
    addPoints,
    incrementUrges,
  } = useApp();

  const [phase, setPhase] = useState('idle'); // idle | running | complete
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal] = useState(0);
  const [urgeMessage, setUrgeMessage] = useState('');
  const [suggestedHobby, setSuggestedHobby] = useState('');
  const [earnedPoints, setEarnedPoints] = useState(0);

  const intervalRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for the urge button
  useEffect(() => {
    if (phase !== 'idle') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [phase, pulseAnim]);

  // Timer countdown
  useEffect(() => {
    if (phase !== 'running') return;

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          completeUrge();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [phase]);

  // Animate progress ring
  useEffect(() => {
    if (phase === 'running' && total > 0) {
      const progress = (total - remaining) / total;
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 900,
        useNativeDriver: false,
      }).start();
    }
  }, [remaining, total, phase, progressAnim]);

  const completeUrge = useCallback(() => {
    const basePoints = 10;
    const bonusPoints = Math.floor(timerMinutes / 5) * 5;
    const totalEarned = basePoints + bonusPoints;

    incrementUrges();
    addPoints(totalEarned);
    setEarnedPoints(totalEarned);
    setPhase('complete');

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Fade in celebration
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [timerMinutes, incrementUrges, addPoints, fadeAnim]);

  function startTimer() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const totalSecs = timerMinutes * 60;
    setTotal(totalSecs);
    setRemaining(totalSecs);
    setPhase('running');

    progressAnim.setValue(0);

    // Pick random urge message
    setUrgeMessage(URGE_MESSAGES[Math.floor(Math.random() * URGE_MESSAGES.length)]);

    // Suggest a hobby
    if (selectedHobbies.length > 0) {
      const hobbyName = selectedHobbies[Math.floor(Math.random() * selectedHobbies.length)];
      const found = SUGGESTED_HOBBIES.find((h) => h.name === hobbyName) ||
        customHobbies.find((h) => h.name === hobbyName);
      setSuggestedHobby(found ? `${found.emoji} ${hobbyName}` : hobbyName);
    } else {
      setSuggestedHobby('');
    }
  }

  function cancelTimer() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    resetToIdle();
  }

  function resetToIdle() {
    setPhase('idle');
    setRemaining(0);
    setTotal(0);
    progressAnim.setValue(0);
    fadeAnim.setValue(0);
  }

  function adjustTimer(delta) {
    const newVal = Math.max(1, Math.min(120, timerMinutes + delta));
    setTimerMinutes(newVal);
    Haptics.selectionAsync();
  }

  function handleTimerInput(text) {
    const num = parseInt(text) || 1;
    setTimerMinutes(Math.max(1, Math.min(120, num)));
  }

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerIcon}>{'\u2637'}</Text>
          <Text style={styles.headerTitle}>Urge Relief</Text>
        </View>
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsBadgeText}>{points} pts</Text>
        </View>
      </View>

      <View style={styles.main}>
        {/* IDLE Phase */}
        {phase === 'idle' && (
          <View style={styles.idleContainer}>
            <Text style={styles.urgeText}>
              Feeling an urge? That's okay. Press the button below and ride it out. You are stronger
              than any craving.
            </Text>

            <View style={styles.timerSetting}>
              <Text style={styles.timerSettingLabel}>Set your timer (minutes):</Text>
              <View style={styles.timerControls}>
                <TouchableOpacity
                  style={styles.timerAdjustBtn}
                  onPress={() => adjustTimer(-1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.timerAdjustText}>-</Text>
                </TouchableOpacity>
                <TextInput
                  style={styles.timerInput}
                  value={String(timerMinutes)}
                  onChangeText={handleTimerInput}
                  keyboardType="number-pad"
                  maxLength={3}
                />
                <TouchableOpacity
                  style={styles.timerAdjustBtn}
                  onPress={() => adjustTimer(1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.timerAdjustText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <TouchableOpacity
                style={styles.urgeButton}
                onPress={startTimer}
                activeOpacity={0.85}
              >
                <Text style={styles.urgeButtonText}>I'm Having{'\n'}an Urge</Text>
                <Text style={styles.urgeButtonSub}>Press & hold on</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        )}

        {/* RUNNING Phase */}
        {phase === 'running' && (
          <View style={styles.runningContainer}>
            <View style={styles.timerRing}>
              <Svg width={200} height={200} viewBox="0 0 200 200">
                <Circle
                  cx={100}
                  cy={100}
                  r={90}
                  fill="none"
                  stroke={COLORS.border}
                  strokeWidth={6}
                />
                <AnimatedCircle
                  cx={100}
                  cy={100}
                  r={90}
                  fill="none"
                  stroke={COLORS.accent}
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  rotation={-90}
                  origin="100, 100"
                />
              </Svg>
              <View style={styles.timerTextContainer}>
                <Text style={styles.timerText}>{formatTime(remaining)}</Text>
              </View>
            </View>

            <Text style={styles.urgeMessageText}>{urgeMessage}</Text>

            {suggestedHobby ? (
              <View style={styles.hobbySuggestion}>
                <Text style={styles.hobbySuggestionLabel}>While you wait, try:</Text>
                <Text style={styles.hobbySuggestionName}>{suggestedHobby}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={cancelTimer}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelBtnText}>Cancel Timer</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* COMPLETE Phase */}
        {phase === 'complete' && (
          <Animated.View style={[styles.completeContainer, { opacity: fadeAnim }]}>
            <Text style={styles.celebrationIcon}>{'\u2714'}</Text>
            <Text style={styles.celebrationTitle}>You did it!</Text>
            <Text style={styles.pointsEarned}>+{earnedPoints} points</Text>
            <Text style={styles.celebrationText}>The urge has passed. You are in control.</Text>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={resetToIdle}
              activeOpacity={0.8}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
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
  main: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },

  // IDLE
  idleContainer: {
    alignItems: 'center',
    gap: 24,
  },
  urgeText: {
    color: COLORS.textMuted,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 320,
  },
  timerSetting: {
    alignItems: 'center',
  },
  timerSettingLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timerAdjustBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerAdjustText: {
    fontSize: 20,
    color: COLORS.text,
    ...FONT.bold,
  },
  timerInput: {
    width: 60,
    textAlign: 'center',
    padding: 8,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    color: COLORS.text,
    fontSize: 20,
    ...FONT.bold,
  },
  urgeButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 15,
  },
  urgeButtonText: {
    fontSize: 18,
    ...FONT.bold,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 24,
  },
  urgeButtonSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 6,
  },

  // RUNNING
  runningContainer: {
    alignItems: 'center',
    gap: 20,
    width: '100%',
  },
  timerRing: {
    width: 200,
    height: 200,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    fontSize: 40,
    ...FONT.extrabold,
    color: COLORS.text,
    letterSpacing: -1,
  },
  urgeMessageText: {
    color: COLORS.textMuted,
    fontSize: 15,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  hobbySuggestion: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
  },
  hobbySuggestionLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  hobbySuggestionName: {
    fontSize: 18,
    ...FONT.bold,
    color: COLORS.accent,
  },
  cancelBtn: {
    backgroundColor: COLORS.bgCard,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelBtnText: {
    color: COLORS.text,
    ...FONT.semibold,
    fontSize: 15,
  },

  // COMPLETE
  completeContainer: {
    alignItems: 'center',
    gap: 12,
  },
  celebrationIcon: {
    fontSize: 64,
    color: COLORS.success,
    marginBottom: 8,
  },
  celebrationTitle: {
    fontSize: 28,
    ...FONT.bold,
    color: COLORS.text,
  },
  pointsEarned: {
    fontSize: 22,
    ...FONT.bold,
    color: COLORS.accent,
  },
  celebrationText: {
    color: COLORS.textMuted,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 12,
  },
  doneBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: RADIUS.md,
  },
  doneBtnText: {
    color: '#fff',
    fontSize: 16,
    ...FONT.semibold,
  },
});
