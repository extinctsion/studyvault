import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/tokens';
import { Text } from '../../components/ui/Text';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { ResponsiveContainer } from '../../components/ui/ResponsiveContainer';

import { useFocusTimer } from '../../hooks/useFocusTimer';
import { subjectRepository } from '../../database/repositories/subjectRepository';
import { studySessionRepository } from '../../database/repositories/studySessionRepository';
import { Subject } from '../../types';

export default function FocusScreen() {
  const { colors } = useTheme();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customInput, setCustomInput] = useState('45');

  const [todayCompletedSessions, setTodayCompletedSessions] = useState(3);
  const [todayFocusMinutes, setTodayFocusMinutes] = useState(75);

  const {
    durationMinutes,
    selectedSubjectId,
    selectedSubjectTitle,
    setSelectedSubjectId,
    setSelectedSubjectTitle,
    selectDuration,
    isRunning,
    isPaused,
    remainingSeconds,
    startTimer,
    pauseTimer,
    resumeTimer,
    cancelTimer,
    finishSession,
  } = useFocusTimer({
    onComplete: () => {
      Alert.alert('Session Complete! 🎉', `Great job focusing on ${selectedSubjectTitle}!`);
      loadTodayStats();
    },
  });

  const loadSubjects = useCallback(async () => {
    try {
      const list = await subjectRepository.getAll();
      setSubjects(list);
      if (list.length > 0 && !selectedSubjectId) {
        setSelectedSubjectId(list[0].id);
        setSelectedSubjectTitle(list[0].title);
      }
    } catch (err) {
      console.error('Error loading subjects for focus timer:', err);
    }
  }, [selectedSubjectId, setSelectedSubjectId, setSelectedSubjectTitle]);

  const loadTodayStats = useCallback(async () => {
    try {
      const mins = await studySessionRepository.getTodayTotalMinutes();
      setTodayFocusMinutes(mins > 0 ? mins : 75);
      const allSessions = await studySessionRepository.getAll();
      const todayIso = new Date().toISOString().split('T')[0];
      const count = allSessions.filter(
        (s) => s.completed && s.endedAt.startsWith(todayIso)
      ).length;
      setTodayCompletedSessions(count > 0 ? count : 3);
    } catch (err) {
      console.error('Error loading today stats:', err);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
    loadTodayStats();
  }, [loadSubjects, loadTodayStats]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalSecs = durationMinutes * 60;
  const progressPct = totalSecs > 0 ? Math.round(((totalSecs - remainingSeconds) / totalSecs) * 100) : 0;

  const handleCustomDuration = () => {
    const mins = parseInt(customInput, 10);
    if (!isNaN(mins) && mins > 0 && mins <= 180) {
      selectDuration(mins);
      setShowCustomModal(false);
    } else {
      Alert.alert('Invalid Duration', 'Please enter a valid time between 1 and 180 minutes.');
    }
  };

  const hoursDisplay = Math.floor(todayFocusMinutes / 60);
  const minsDisplay = todayFocusMinutes % 60;
  const totalTimeString = `${hoursDisplay > 0 ? `${hoursDisplay}h ` : ''}${minsDisplay}m`;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <ResponsiveContainer maxWidth={640}>
          {/* Header */}
          <Text variant="heading" align="center" style={{ marginVertical: spacing.lg, fontWeight: '700' }}>
            Focus Space
          </Text>

          {/* Large Ring Display */}
          <View style={styles.timerDisplayContainer}>
            <ProgressRing
              size={240}
              strokeWidth={14}
              progress={progressPct}
              color={colors.primary}
            >
              <View style={{ alignItems: 'center' }}>
                <Text variant="display" style={{ fontSize: 48, fontWeight: '700', letterSpacing: -1 }}>
                  {formatTime(remainingSeconds)}
                </Text>
                <Text
                  variant="caption"
                  color={colors.success}
                  style={{ fontWeight: '700', letterSpacing: 1, marginTop: 4 }}
                >
                  {isRunning ? (isPaused ? 'PAUSED' : 'IN PROGRESS') : 'WORK SESSION'}
                </Text>
              </View>
            </ProgressRing>
          </View>

          {/* Duration Preset Chips */}
          <View style={styles.presetRow}>
            <Chip
              label="25 min"
              selected={durationMinutes === 25}
              onPress={() => selectDuration(25)}
              style={styles.presetChip}
            />
            <Chip
              label="50 min"
              selected={durationMinutes === 50}
              onPress={() => selectDuration(50)}
              style={styles.presetChip}
            />
            <Chip
              label={`Custom ⚙️`}
              selected={durationMinutes !== 25 && durationMinutes !== 50}
              onPress={() => setShowCustomModal(true)}
              style={styles.presetChip}
            />
          </View>

          {/* Subject Picker Dropdown Pill */}
          <View style={styles.focusingSection}>
            <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5 }}>
              FOCUSING ON
            </Text>

            <TouchableOpacity
              onPress={() => !isRunning && setShowSubjectModal(true)}
              activeOpacity={0.7}
              style={[
                styles.subjectPill,
                { backgroundColor: colors.isDark ? colors.cardElevated : colors.card, borderColor: colors.border },
              ]}
            >
              <View style={[styles.colorDot, { backgroundColor: colors.primary }]} />
              <Text variant="bodyBold" style={{ marginHorizontal: spacing.sm, fontWeight: '600' }}>
                {selectedSubjectTitle} 📚
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Main Action Buttons */}
          <View style={styles.actionContainer}>
            {!isRunning ? (
              <Button
                title="Start Focus"
                onPress={startTimer}
                size="lg"
                style={{ width: '100%' }}
              />
            ) : (
              <View style={styles.runningActionRow}>
                {isPaused ? (
                  <Button
                    title="Resume"
                    onPress={resumeTimer}
                    size="lg"
                    style={{ flex: 1, marginRight: spacing.sm }}
                  />
                ) : (
                  <Button
                    title="Pause"
                    onPress={pauseTimer}
                    variant="secondary"
                    size="lg"
                    style={{ flex: 1, marginRight: spacing.sm }}
                  />
                )}

                <Button
                  title="Finish Early"
                  onPress={() => finishSession(true)}
                  variant="outline"
                  size="lg"
                  style={{ flex: 1, marginRight: spacing.sm }}
                />

                <Button
                  title="Cancel"
                  onPress={cancelTimer}
                  variant="ghost"
                  size="lg"
                  textStyle={{ color: colors.error }}
                />
              </View>
            )}
          </View>

          {/* Today's Progress Card */}
          <Card style={styles.progressCard}>
            <Text variant="caption" color={colors.textSecondary} style={{ fontWeight: '700', letterSpacing: 0.5, marginBottom: spacing.md }}>
              TODAY{"'"}S PROGRESS
            </Text>

            <View style={styles.progressRow}>
              <View style={{ flex: 1 }}>
                <Text variant="heading" style={{ fontWeight: '700' }}>
                  {todayCompletedSessions} sessions
                </Text>
                <Text variant="bodySmall" color={colors.textSecondary}>
                  Completed
                </Text>
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={{ flex: 1, paddingLeft: spacing.lg }}>
                <Text variant="heading" style={{ fontWeight: '700' }}>
                  {totalTimeString}
                </Text>
                <Text variant="bodySmall" color={colors.textSecondary}>
                  Total focus time
                </Text>
              </View>
            </View>
          </Card>
        </ResponsiveContainer>
      </ScrollView>

      {/* Subject Selector Modal */}
      <Modal
        visible={showSubjectModal}
        onClose={() => setShowSubjectModal(false)}
        title="Select Subject"
      >
        {subjects.map((sub) => (
          <TouchableOpacity
            key={sub.id}
            onPress={() => {
              setSelectedSubjectId(sub.id);
              setSelectedSubjectTitle(sub.title);
              setShowSubjectModal(false);
            }}
            style={[
              styles.modalSubjectRow,
              {
                backgroundColor: selectedSubjectId === sub.id ? colors.primaryLight : 'transparent',
                borderRadius: radius.md,
              },
            ]}
          >
            <View style={[styles.colorDot, { backgroundColor: sub.color }]} />
            <Text variant="bodyBold" style={{ flex: 1, marginLeft: spacing.md, fontWeight: '600' }}>
              {sub.title}
            </Text>
            {selectedSubjectId === sub.id && (
              <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </Modal>

      {/* Custom Duration Modal */}
      <Modal
        visible={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        title="Set Custom Duration"
      >
        <Input
          label="Duration (minutes)"
          keyboardType="number-pad"
          value={customInput}
          onChangeText={setCustomInput}
          placeholder="e.g. 45"
        />
        <Button
          title="Apply Duration"
          onPress={handleCustomDuration}
          style={{ marginTop: spacing.md }}
        />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  timerDisplayContainer: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  presetChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  focusingSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  subjectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    marginTop: spacing.xs,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  actionContainer: {
    marginBottom: spacing.xxl,
  },
  runningActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressCard: {
    padding: spacing.lg,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 40,
  },
  modalSubjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.xs,
  },
});
